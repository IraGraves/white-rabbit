from osgeo import gdal
import sys
import os

def check_file(path, line):
    print(f"Opening {path}...")
    if not os.path.exists(path):
        print("File not found!")
        return
        
    ds = gdal.Open(path)
    if not ds:
        print("Failed to open file (GDAL Open returned None)")
        return

    print(f"Size: {ds.RasterXSize} x {ds.RasterYSize}")
    band = ds.GetRasterBand(1)
    
    print(f"Attempting to read scanline {line}...")
    try:
        data = band.ReadAsArray(0, line, ds.RasterXSize, 1)
        if data is None:
             print("ReadAsArray returned None (Error)")
        else:
             print(f"Success! Read {data.shape} pixels.")
             print("Sample data:", data[0][:10])
    except Exception as e:
        print(f"Exception during read: {e}")

if __name__ == "__main__":
    # Hardcoded path from log for convenience
    fpath = r"D:\Moon\albedo\WAC_EMP_643NM_E300N2250_304P.IMG"
    line = 479
    if len(sys.argv) > 1:
        fpath = sys.argv[1]
    
    check_file(fpath, line)
