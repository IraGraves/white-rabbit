#!/usr/bin/env python3
"""
upload_deep_stars_r2.py
Uploads Deep Gaia DR3 WRST-v2 binary star chunks (stars_data_5..8.bin) from
E:\WhiteRabbit\data\stars\chunks\ to Cloudflare R2 under prefix `stars/`
using credentials from repo `.env.r2`.
"""

import os
import sys
import time
from pathlib import Path

import boto3
from botocore.config import Config

REPO_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = REPO_ROOT / ".env.r2"
CHUNKS_DIR = Path(r"E:\WhiteRabbit\data\stars\chunks")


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
    load_env(ENV_FILE)
    account_id = os.environ.get("R2_ACCOUNT_ID", "").strip()
    access_key = os.environ.get("R2_ACCESS_KEY_ID", "").strip()
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY", "").strip()
    bucket = os.environ.get("R2_BUCKET", "white-rabbit-tiles").strip()

    if not (account_id and access_key and secret_key):
        print("ERROR: Missing R2 credentials in .env.r2 or environment.", file=sys.stderr)
        sys.exit(1)

    if not CHUNKS_DIR.is_dir():
        print(f"ERROR: Chunks directory not found: {CHUNKS_DIR}", file=sys.stderr)
        sys.exit(1)

    files = sorted(CHUNKS_DIR.glob("stars_data_*.bin"))
    if not files:
        print(f"ERROR: No stars_data_*.bin files found in {CHUNKS_DIR}", file=sys.stderr)
        sys.exit(1)

    client = boto3.client(
        "s3",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(region_name="auto", retries={"max_attempts": 5, "mode": "standard"}),
    )

    total_bytes = sum(f.stat().st_size for f in files)
    print(f"Uploading {len(files)} Deep Gaia DR3 star chunks ({total_bytes / 1e6:.2f} MB) to r2://{bucket}/stars/ ...", flush=True)

    for fp in files:
        key = f"stars/{fp.name}"
        t0 = time.time()
        size = fp.stat().st_size
        client.upload_file(
            str(fp),
            bucket,
            key,
            ExtraArgs={
                "ContentType": "application/octet-stream",
                "CacheControl": "public, max-age=31536000, immutable",
            },
        )
        dt = time.time() - t0
        mbps = (size / 1e6) / max(dt, 0.01)
        print(f"  [UPLOADED] {key} ({size / 1e6:.2f} MB in {dt:.1f}s, {mbps:.1f} MB/s)", flush=True)

    print("All Deep Gaia DR3 star chunks uploaded cleanly!", flush=True)


if __name__ == "__main__":
    main()
