"""Parallel resumable uploader for S2 3D Tiles (Moon & Mars Z0-6) to Cloudflare R2.

Uses Cloudflare R2's S3-compatible API via boto3 with:
- Fast remote inventory scan (`list_objects_v2`) so interrupted uploads resume without
  re-uploading unchanged files (preserves free-tier Class A write quota).
- Optimal Content-Type & immutable Cache-Control headers for .glb / .subtree / tileset.json.
- Parallel ThreadPoolExecutor uploads (default 32 workers).

Credentials are read from environment variables or a gitignored `.env.r2` file in repo root:
  R2_ACCOUNT_ID=...
  R2_ACCESS_KEY_ID=...
  R2_SECRET_ACCESS_KEY=...
  R2_BUCKET=white-rabbit-tiles

Usage:
  python scripts/texture-pipeline/tools/upload_r2.py --planet moon --dry-run
  python scripts/texture-pipeline/tools/upload_r2.py --planet all --workers 32
"""

from __future__ import annotations

import argparse
import hashlib
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Dict, List, Tuple

try:
    import boto3
    from botocore.config import Config
except ImportError:  # Optional for --dry-run and unit tests
    boto3 = None
    Config = None


TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from paths import REPO_ROOT, discover_tilesets

DEFAULT_DATASETS: Dict[str, Tuple[Path, str]] = discover_tilesets()


def load_env_file(env_path: Path) -> None:
    """Load simple KEY=VALUE pairs from a local .env.r2 file without overriding existing env vars."""
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def get_headers_for_file(rel_posix: str) -> Tuple[str, str]:
    """Return (ContentType, CacheControl) tuned for S2 3D Tiles streaming."""
    lower = rel_posix.lower()
    if lower.endswith(".glb"):
        return ("model/gltf-binary", "public, max-age=31536000, immutable")
    if lower.endswith(".subtree"):
        return ("application/octet-stream", "public, max-age=31536000, immutable")
    if lower.endswith(".json"):
        return ("application/json", "public, max-age=3600")
    if lower.endswith(".ktx2"):
        return ("image/ktx2", "public, max-age=31536000, immutable")
    return ("application/octet-stream", "public, max-age=86400")


def create_r2_client(account_id: str, access_key: str, secret_key: str, max_pool: int):
    if boto3 is None or Config is None:
        raise RuntimeError("boto3 is required for live R2 uploads. Install via: pip install boto3")
    endpoint = f"https://{account_id}.r2.cloudflarestorage.com"
    cfg = Config(
        region_name="auto",
        max_pool_connections=max(max_pool + 8, 32),
        retries={"max_attempts": 5, "mode": "standard"},
    )
    return boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=cfg,
    )


def list_remote_meta(client, bucket: str, prefix: str) -> Dict[str, Tuple[int, str]]:
    """Fetch existing remote object keys -> (byte_size, etag) under prefix."""
    existing: Dict[str, Tuple[int, str]] = {}
    paginator = client.get_paginator("list_objects_v2")
    kwargs = {"Bucket": bucket}
    if prefix:
        kwargs["Prefix"] = prefix
    for page in paginator.paginate(**kwargs):
        for obj in page.get("Contents", []):
            etag = (obj.get("ETag") or "").strip('"').lower()
            existing[obj["Key"]] = (int(obj["Size"]), etag)
    return existing


def md5_hex(fp: Path) -> str:
    h = hashlib.md5()
    with fp.open("rb") as f:
        for chunk in iter(lambda: f.read(262144), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_local_files(local_dir: Path, remote_prefix: str) -> List[Tuple[Path, str, int]]:
    """Collect (local_path, remote_key, size_bytes) for all tileset files (tileset.json last)."""
    if not local_dir.is_dir():
        raise FileNotFoundError(f"Local tileset directory not found: {local_dir}")

    items: List[Tuple[Path, str, int]] = []
    root_json: List[Tuple[Path, str, int]] = []
    prefix_clean = remote_prefix.strip("/")

    for dirpath, _dirnames, filenames in os.walk(local_dir):
        dp = Path(dirpath)
        for fn in filenames:
            fp = dp / fn
            rel = fp.relative_to(local_dir).as_posix()
            key = f"{prefix_clean}/{rel}" if prefix_clean else rel
            size = fp.stat().st_size
            if rel == "tileset.json":
                root_json.append((fp, key, size))
            else:
                items.append((fp, key, size))

    # Upload tileset.json last so clients never see a manifest pointing to missing tiles
    items.extend(root_json)
    return items


def upload_dataset(
    client,
    bucket: str,
    local_dir: Path,
    remote_prefix: str,
    workers: int,
    dry_run: bool,
    force: bool,
) -> Tuple[int, int, int]:
    print(f"\n=== Scanning {local_dir} -> r2://{bucket}/{remote_prefix}/ ===")
    local_files = collect_local_files(local_dir, remote_prefix)
    total_local_bytes = sum(sz for _, _, sz in local_files)
    print(f"Local files: {len(local_files):,} ({total_local_bytes / (1024**3):.2f} GiB)")

    workers = max(1, int(workers))
    prefix_clean = remote_prefix.strip("/")
    list_prefix = f"{prefix_clean}/" if prefix_clean else ""

    existing: Dict[str, Tuple[int, str]] = {}
    if not force and client is not None:
        t0 = time.perf_counter()
        existing = list_remote_meta(client, bucket, list_prefix)
        print(
            f"Remote existing objects: {len(existing):,} (scanned in {time.perf_counter() - t0:.1f}s)"
        )

    to_upload: List[Tuple[Path, str, int]] = []
    skipped = 0
    for fp, key, size in local_files:
        remote = existing.get(key)
        is_fixed_size_meta = key.endswith(".subtree") or key.endswith(".json")
        if not force and remote is not None and remote[0] == size:
            # Binary .subtree files have fixed size per depth, so verify MD5/ETag before skipping
            if not is_fixed_size_meta or (remote[1] and "-" not in remote[1] and remote[1] == md5_hex(fp)):
                skipped += 1
                continue
        to_upload.append((fp, key, size))

    upload_bytes = sum(sz for _, _, sz in to_upload)
    print(
        f"To upload: {len(to_upload):,} files ({upload_bytes / (1024**3):.2f} GiB) | "
        f"Skipped (unchanged): {skipped:,}"
    )

    if dry_run or not to_upload:
        if dry_run:
            print("[DRY RUN] No objects were uploaded.")
        return (len(to_upload), skipped, 0)

    def _put_one(entry: Tuple[Path, str, int]) -> int:
        fp, key, size = entry
        content_type, cache_control = get_headers_for_file(key)
        with fp.open("rb") as fh:
            client.put_object(
                Bucket=bucket,
                Key=key,
                Body=fh,
                ContentType=content_type,
                CacheControl=cache_control,
            )
        return size

    t_start = time.perf_counter()
    done_count = 0
    done_bytes = 0
    failed = 0
    total = len(to_upload)

    # Keep tileset.json strictly last even under parallel execution (supports empty prefix too)
    is_manifest = lambda k: k == "tileset.json" or k.endswith("/tileset.json")
    manifest_items = [x for x in to_upload if is_manifest(x[1])]
    body_items = [x for x in to_upload if not is_manifest(x[1])]

    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(_put_one, item): item for item in body_items}
        for fut in as_completed(futures):
            item = futures[fut]
            try:
                sz = fut.result()
                done_count += 1
                done_bytes += sz
            except Exception as exc:
                failed += 1
                print(f"\n[ERROR] Failed uploading {item[1]}: {exc}", file=sys.stderr)

            if done_count % 250 == 0 or done_count == len(body_items):
                elapsed = max(time.perf_counter() - t_start, 0.001)
                rate_f = done_count / elapsed
                rate_mb = (done_bytes / (1024 * 1024)) / elapsed
                rem = max(total - done_count - failed, 0)
                eta_s = rem / rate_f if rate_f > 0 else 0
                pct = 100.0 * (done_count + failed) / total
                print(
                    f"\r  [{pct:5.1f}%] {done_count:,}/{total:,} files | "
                    f"{done_bytes / (1024**3):.2f} GiB | {rate_f:5.1f} files/s | "
                    f"{rate_mb:5.1f} MiB/s | ETA {eta_s / 60:.1f} min",
                    end="",
                    flush=True,
                )

    # Upload tileset.json last once all content & subtrees succeeded
    if manifest_items and failed == 0:
        for item in manifest_items:
            try:
                done_bytes += _put_one(item)
                done_count += 1
            except Exception as exc:
                failed += 1
                print(f"\n[ERROR] Failed uploading manifest {item[1]}: {exc}", file=sys.stderr)

    elapsed = time.perf_counter() - t_start
    print(
        f"\nFinished {remote_prefix}: {done_count:,} uploaded, {skipped:,} skipped, "
        f"{failed:,} failed in {elapsed / 60:.1f} min."
    )
    return (done_count, skipped, failed)


def main() -> int:
    parser = argparse.ArgumentParser(description="Upload S2 3D Tilesets to Cloudflare R2")
    parser.add_argument(
        "--planet",
        choices=sorted(DEFAULT_DATASETS.keys()) + ["all"],
        default="all",
        help="Which dataset to upload (default: all)",
    )
    parser.add_argument("--bucket", default=None, help="R2 bucket name (or R2_BUCKET env var)")
    parser.add_argument(
        "--workers", type=int, default=32, help="Parallel upload threads (default: 32)"
    )
    parser.add_argument(
        "--dry-run", action="store_true", help="Scan & report without uploading anything"
    )
    parser.add_argument(
        "--force", action="store_true", help="Re-upload even if remote size already matches"
    )
    parser.add_argument(
        "--local-dir", type=Path, default=None, help="Override local directory (single planet only)"
    )
    parser.add_argument(
        "--prefix", type=str, default=None, help="Override remote key prefix (single planet only)"
    )
    args = parser.parse_args()

    load_env_file(REPO_ROOT / ".env.r2")

    account_id = os.environ.get("R2_ACCOUNT_ID", "").strip()
    access_key = os.environ.get("R2_ACCESS_KEY_ID", "").strip()
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY", "").strip()
    bucket = (args.bucket or os.environ.get("R2_BUCKET", "")).strip()

    client = None
    if not args.dry_run or (account_id and access_key and secret_key and bucket):
        missing = [
            name
            for name, val in [
                ("R2_ACCOUNT_ID", account_id),
                ("R2_ACCESS_KEY_ID", access_key),
                ("R2_SECRET_ACCESS_KEY", secret_key),
                ("R2_BUCKET / --bucket", bucket),
            ]
            if not val
        ]
        if missing:
            print(
                "Missing R2 configuration: "
                + ", ".join(missing)
                + "\nCreate a gitignored `.env.r2` file in the repo root (see scripts/texture-pipeline/CLOUDFLARE_R2.md).",
                file=sys.stderr,
            )
            return 2
        client = create_r2_client(account_id, access_key, secret_key, args.workers)
    else:
        bucket = bucket or "<R2_BUCKET>"

    targets = sorted(DEFAULT_DATASETS.keys()) if args.planet == "all" else [args.planet]
    if (args.local_dir or args.prefix) and len(targets) > 1:
        print("--local-dir / --prefix can only be used with a single --planet.", file=sys.stderr)
        return 2

    total_failed = 0
    for planet in targets:
        default_dir, default_prefix = DEFAULT_DATASETS[planet]
        local_dir = args.local_dir or default_dir
        prefix = args.prefix or default_prefix
        _, _, failed = upload_dataset(
            client=client,
            bucket=bucket,
            local_dir=local_dir,
            remote_prefix=prefix,
            workers=args.workers,
            dry_run=args.dry_run,
            force=args.force,
        )
        total_failed += failed

    return 1 if total_failed > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
