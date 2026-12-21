#!/usr/bin/env python3
"""
upload_galaxies_r2.py
Uploads real 3D Galaxy Survey WRGX-v1 binary chunks & galaxies_manifest.json from
`E:\WhiteRabbit\data\galaxies\` to Cloudflare R2 under prefix `galaxies/`.
"""

import os
import sys
import time
from pathlib import Path

import boto3
from botocore.config import Config

REPO_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = REPO_ROOT / ".env.r2"
LOCAL_DIR = Path(r"E:\WhiteRabbit\data\galaxies")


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
        print("ERROR: Missing R2 credentials in .env.r2", file=sys.stderr)
        sys.exit(1)

    files = sorted([p for p in LOCAL_DIR.iterdir() if p.is_file() and p.suffix in (".bin", ".json")])
    if not files:
        print(f"ERROR: No .bin/.json files found in {LOCAL_DIR}", file=sys.stderr)
        sys.exit(1)

    client = boto3.client(
        "s3",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(region_name="auto", retries={"max_attempts": 5, "mode": "standard"}),
    )

    total_bytes = sum(f.stat().st_size for f in files)
    print(f"Uploading {len(files)} galaxy survey files ({total_bytes / 1e6:.2f} MB) to r2://{bucket}/galaxies/ ...", flush=True)
    for fp in files:
        key = f"galaxies/{fp.name}"
        is_json = fp.suffix == ".json"
        t0 = time.time()
        client.upload_file(
            str(fp),
            bucket,
            key,
            ExtraArgs={
                "ContentType": "application/json; charset=utf-8" if is_json else "application/octet-stream",
                "CacheControl": "public, max-age=300" if is_json else "public, max-age=31536000, immutable",
            },
        )
        print(f"  [UPLOADED] {key} ({fp.stat().st_size / 1e6:.2f} MB in {time.time() - t0:.1f}s)", flush=True)

    print("All real 3D galaxy survey chunks uploaded cleanly!", flush=True)


if __name__ == "__main__":
    main()
