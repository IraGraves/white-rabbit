#!/usr/bin/env python3
"""
upload_dr4_stars_r2.py
Fast concurrent uploader for Gaia DR4 datasets (`octree`, `sky`, `chunks`)
to Cloudflare R2 under prefix `stars/dr4/` (leaving legacy live `stars/` untouched!).

Usage:
  python scripts/upload_dr4_stars_r2.py --target octree
  python scripts/upload_dr4_stars_r2.py --target sky
  python scripts/upload_dr4_stars_r2.py --target chunks
"""

import argparse
import concurrent.futures
import os
import sys
import time
from pathlib import Path

import boto3
from botocore.config import Config

REPO_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = REPO_ROOT / ".env.r2"

TARGETS = {
    "octree": (Path(r"E:\WhiteRabbit\data\stars\dr4_octree"), "stars/dr4/octree"),
    "sky": (Path(r"E:\WhiteRabbit\data\stars\dr4_sky"), "stars/dr4/sky"),
    "chunks": (Path(r"E:\WhiteRabbit\data\stars\dr4_chunks"), "stars/dr4/chunks"),
}


def load_env(path: Path) -> None:
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--target", required=True, choices=list(TARGETS.keys()))
    parser.add_argument("--workers", type=int, default=12)
    args = parser.parse_args()

    load_env(ENV_FILE)
    account_id = os.environ.get("R2_ACCOUNT_ID", "").strip()
    access_key = os.environ.get("R2_ACCESS_KEY_ID", "").strip()
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY", "").strip()
    bucket = os.environ.get("R2_BUCKET", "white-rabbit-tiles").strip()

    if not (account_id and access_key and secret_key):
        print("ERROR: Missing R2 credentials in .env.r2", file=sys.stderr)
        sys.exit(1)

    local_dir, prefix = TARGETS[args.target]
    if not local_dir.is_dir():
        print(f"ERROR: Local directory not found: {local_dir}", file=sys.stderr)
        sys.exit(1)

    files = sorted([p for p in local_dir.iterdir() if p.is_file() and p.suffix in (".bin", ".json")])
    if not files:
        print(f"ERROR: No .bin/.json files in {local_dir}", file=sys.stderr)
        sys.exit(1)

    client = boto3.client(
        "s3",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(
            region_name="auto",
            max_pool_connections=args.workers + 4,
            retries={"max_attempts": 5, "mode": "standard"},
        ),
    )

    total_bytes = sum(f.stat().st_size for f in files)
    print(f"Uploading {len(files)} files ({total_bytes / 1e6:.2f} MB) to r2://{bucket}/{prefix}/ ...", flush=True)
    t0 = time.time()

    def upload_one(fp: Path) -> tuple[str, int]:
        key = f"{prefix}/{fp.name}"
        is_json = fp.suffix == ".json"
        extra = {
            "ContentType": "application/json; charset=utf-8" if is_json else "application/octet-stream",
            "CacheControl": "public, max-age=300" if is_json else "public, max-age=31536000, immutable",
        }
        client.upload_file(str(fp), bucket, key, ExtraArgs=extra)
        return key, fp.stat().st_size

    done_files = 0
    done_bytes = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = [pool.submit(upload_one, f) for f in files]
        for fut in concurrent.futures.as_completed(futs):
            key, sz = fut.result()
            done_files += 1
            done_bytes += sz
            if done_files % 20 == 0 or done_files == len(files) or key.endswith(".json"):
                print(
                    f"  [{done_files}/{len(files)}] {key} ({done_bytes / 1e6:.1f}/{total_bytes / 1e6:.1f} MB)",
                    flush=True,
                )

    dt = time.time() - t0
    print(f"Uploaded {done_files} files ({done_bytes / 1e6:.2f} MB) in {dt:.1f}s ({done_bytes / 1e6 / max(dt, 0.1):.1f} MB/s)!", flush=True)


if __name__ == "__main__":
    main()
