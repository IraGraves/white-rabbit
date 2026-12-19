"""Repair the single upstream corrupt LZW tile (4,8) in USGS Ceres Dawn FC mosaic and tile Ceres S2."""
from pathlib import Path
import sys
import numpy as np
from osgeo import gdal

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))
from paths import raw_body_dir

gdal.DontUseExceptions()

ceres_dir = raw_body_dir("Ceres")
src_path = ceres_dir / "Ceres_Dawn_FC_DLR_global_59ppd_Feb2016.tif"
dst_path = ceres_dir / "Ceres_Dawn_FC_DLR_clean.tif"

src = gdal.Open(str(src_path))
band = src.GetRasterBand(1)
w, h = src.RasterXSize, src.RasterYSize
bw, bh = band.GetBlockSize()
print(f"Repairing Ceres {w}x{h} (blocks {bw}x{bh})...", flush=True)

arr = np.zeros((h, w), dtype=np.uint8)
mask = np.ones((h, w), dtype=np.uint8)  # 1 = valid, 0 = missing
bad_blocks = 0

for y in range(0, h, bh):
    rh = min(bh, h - y)
    for x in range(0, w, bw):
        rw = min(bw, w - x)
        block = band.ReadAsArray(x, y, rw, rh)
        if block is None:
            bad_blocks += 1
            mask[y : y + rh, x : x + rw] = 0
        else:
            arr[y : y + rh, x : x + rw] = block.astype(np.uint8)

src = None
print(f"Read complete: {bad_blocks} corrupt LZW block(s) isolated; filling seamlessly...", flush=True)

# Write clean tiled GeoTIFF and run GDAL FillNodata on the missing block
drv = gdal.GetDriverByName("GTiff")
out = drv.Create(str(dst_path), w, h, 1, gdal.GDT_Byte, options=["TILED=YES", "COMPRESS=DEFLATE"])
out.SetGeoTransform((-180.0, 360.0 / w, 0.0, 90.0, 0.0, -180.0 / h))
out.SetProjection(
    'GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],'
    'PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]]'
)
out_band = out.GetRasterBand(1)
out_band.WriteArray(arr)

if bad_blocks > 0:
    mem_drv = gdal.GetDriverByName("MEM")
    m_ds = mem_drv.Create("", w, h, 1, gdal.GDT_Byte)
    m_band = m_ds.GetRasterBand(1)
    m_band.WriteArray(mask)
    gdal.FillNodata(targetBand=out_band, maskBand=m_band, maxSearchDist=max(bw, bh) * 2, smoothingIterations=2)
    m_ds = None

out_band.FlushCache()
out = None
print(f"Saved clean repaired Ceres mosaic -> {dst_path}", flush=True)
