#include "S2Buffering.h"
#include "ogr_spatialref.h"
#include "cpl_string.h"
#include <cmath>
#include <algorithm>
#include <iostream>
#include <iomanip>

BufferManager::BufferManager(GDALDataset* dsEq, GDALDataset* dsN, GDALDataset* dsS, 
                             double* gtEq, double* gtN, double* gtS, bool isProjected, 
                             int w, int h)
    : poSrcDS(dsEq), poSrcNorthDS(dsN), poSrcSouthDS(dsS),
      adfGT(gtEq), adfGTNorth(gtN), adfGTSouth(gtS),
      bIsProjected(isProjected), srcW(w), srcH(h)
{
}

bool BufferManager::LoadBuffersForChunk(int face, int cOff, int rOff, int w, int h, int finalWidth,
                                        double chunkMinLat, double chunkMaxLat, 
                                        double chunkMinLon, double chunkMaxLon,
                                        double semiMajor, double semiMinor, bool isGeodetic,
                                        int bands, bool debug_mode)
{
    // Clear previous state
    primary.Clear();
    secondary.Clear();

    if (cOff == 0 && rOff == 0) std::cout << "[INFO] Loading Initial Buffers for Face " << face << "..." << std::endl;

    // "Overlap" logic with 0.5 deg safety margin around +-60 deg
    bool overlapsNorth = (chunkMaxLat > 59.5) && poSrcNorthDS;
    bool overlapsSouth = (chunkMinLat < -59.5) && poSrcSouthDS;
    bool overlapsEq = (!poSrcNorthDS && !poSrcSouthDS) || (chunkMinLat < 60.5 && chunkMaxLat > -60.5);
    
    // Default to Primary = Equator
    GDALDataset* pBufDS = poSrcDS;
    double* pBufGT = adfGT;
    const char* primName = "Primary";
    
    GDALDataset* pBufDS2 = nullptr;
    double* pBufGT2 = nullptr;

    if (overlapsNorth) {
        pBufDS = poSrcNorthDS;
        pBufGT = adfGTNorth;
        primName = "NorthPole";
        if (overlapsEq) {
             pBufDS2 = poSrcDS;
             pBufGT2 = adfGT;
        }
    } else if (overlapsSouth) {
        pBufDS = poSrcSouthDS;
        pBufGT = adfGTSouth;
        primName = "SouthPole";
        if (overlapsEq) {
             pBufDS2 = poSrcDS;
             pBufGT2 = adfGT;
        }
    } else {
        // purely equatorial
        pBufDS = poSrcDS;
        pBufGT = adfGT;
        primName = "Equator";
    }

    // Load Primary
    LoadSingleBuffer(pBufDS, pBufGT, primary, face, cOff, rOff, w, h, finalWidth,
                     chunkMinLon, chunkMaxLon, chunkMinLat, chunkMaxLat,
                     semiMajor, semiMinor, isGeodetic, bands, debug_mode, primName);
    
    if (primary.IsEmpty()) return false;

    // Load Secondary (if active)
    if (pBufDS2) {
         LoadSingleBuffer(pBufDS2, pBufGT2, secondary, face, cOff, rOff, w, h, finalWidth,
                          chunkMinLon, chunkMaxLon, chunkMinLat, chunkMaxLat,
                          semiMajor, semiMinor, isGeodetic, bands, debug_mode, "EquatorSecondary");
         if (secondary.IsEmpty()) return false;
    }
    
    return true;
}

void BufferManager::LoadSingleBuffer(GDALDataset* ds, double* gt, BufferState& state, 
                                     int face, int cOff, int rOff, int w, int h, int finalWidth,
                                     double chunkMinLon, double chunkMaxLon,
                                     double chunkMinLat, double chunkMaxLat,
                                     double semiMajor, double semiMinor, bool isGeodetic,
                                     int bands, bool debug_mode, const char* name)
{
    state.Clear();
    state.sourceDS = ds;
    state.isNorthPole = (ds == poSrcNorthDS);
    state.isSouthPole = (ds == poSrcSouthDS);
    state.isEquator = (ds == poSrcDS);
    std::copy(gt, gt + 6, state.adfGT);

    int dsW = ds->GetRasterXSize();
    int dsH = ds->GetRasterYSize();
    state.srcW = dsW;
    state.srcH = dsH;

    int bHasND = 0;
    double ndVal = ds->GetRasterBand(1)->GetNoDataValue(&bHasND);
    state.hasNoData = (bHasND != 0);
    state.noData = ndVal;

    const OGRSpatialReference* srcSRS = ds->GetSpatialRef();
    bool needCT = (srcSRS != nullptr) && !srcSRS->IsGeographic();
    state.isProjected = needCT;

    std::shared_ptr<OGRCoordinateTransformation> poCT = nullptr;
    if (needCT) {
        OGRSpatialReference oLatLon;
        oLatLon.CopyGeogCSFrom(srcSRS);
        oLatLon.SetAxisMappingStrategy(OAMS_TRADITIONAL_GIS_ORDER);

        OGRSpatialReference oDstSRS(*srcSRS);
        oDstSRS.SetAxisMappingStrategy(OAMS_TRADITIONAL_GIS_ORDER);

        OGRCoordinateTransformation* rawCT = OGRCreateCoordinateTransformation(&oLatLon, &oDstSRS);
        if (!rawCT) {
            std::cerr << "[ERROR] Failed to create Coordinate Transformation for " << name << ". Check projections." << std::endl;
            state.Clear();
            return;
        }
        poCT = std::shared_ptr<OGRCoordinateTransformation>(rawCT, [](OGRCoordinateTransformation* p) {
            if (p) OGRCoordinateTransformation::DestroyCT(p);
        });
        state.poCT = poCT;
    }

    double min_px = 1e15, max_px = -1e15;
    double min_py = 1e15, max_py = -1e15;
    const int steps = 12;

    if (poCT) {
        // Projected (e.g. Polar Stereographic): dense sampling of chunk to find source pixel bounds.
        // Clamp out-of-raster samples to [0, dsW-1] x [0, dsH-1] so chunks crossing the 60-deg edge
        // never clip the outer border pixels of the polar raster.
        bool anyInBounds = false;
        double rawMinX = 1e15, rawMaxX = -1e15, rawMinY = 1e15, rawMaxY = -1e15;
        for (int i = 0; i <= steps; ++i) {
            for (int j = 0; j <= steps; ++j) {
                double u = (double)(cOff + (double)w * i / steps) / (double)finalWidth;
                double v = 1.0 - (double)(rOff + (double)h * j / steps) / (double)finalWidth;
                
                Point3D p = face_uv_to_xyz(face, u, v);
                double lat, lon;
                xyz_to_latlon(p, semiMajor, semiMinor, lat, lon, isGeodetic);
                
                double tx = lon, ty = lat;
                if (poCT->Transform(1, &tx, &ty)) {
                    double px = (tx - gt[0]) / gt[1];
                    double py = (ty - gt[3]) / gt[5];
                    rawMinX = std::min(rawMinX, px);
                    rawMaxX = std::max(rawMaxX, px);
                    rawMinY = std::min(rawMinY, py);
                    rawMaxY = std::max(rawMaxY, py);
                    if (px >= 0 && px <= dsW && py >= 0 && py <= dsH) {
                        anyInBounds = true;
                    }
                }
            }
        }
        if (rawMinX < 1e14) {
            min_px = std::clamp(rawMinX, 0.0, (double)(dsW - 1));
            max_px = std::clamp(rawMaxX, 0.0, (double)(dsW - 1));
            min_py = std::clamp(rawMinY, 0.0, (double)(dsH - 1));
            max_py = std::clamp(rawMaxY, 0.0, (double)(dsH - 1));
            (void)anyInBounds;
        }
    } else {
        // Geographic (Equirectangular): dense sampling with antimeridian-safe X unwrapping
        bool hasRef = false;
        double ref_px = 0.0;
        for (int i = 0; i <= steps; ++i) {
            for (int j = 0; j <= steps; ++j) {
                double u = (double)(cOff + (double)w * i / steps) / (double)finalWidth;
                double v = 1.0 - (double)(rOff + (double)h * j / steps) / (double)finalWidth;
                Point3D p = face_uv_to_xyz(face, u, v);
                double lat, lon;
                xyz_to_latlon(p, semiMajor, semiMinor, lat, lon, isGeodetic);

                double py = (lat - gt[3]) / gt[5];
                min_py = std::min(min_py, py);
                max_py = std::max(max_py, py);

                double sx = (lon - gt[0]) / gt[1];
                while (sx < 0.0) sx += dsW;
                while (sx >= dsW) sx -= dsW;

                if (!hasRef) {
                    ref_px = sx;
                    hasRef = true;
                } else {
                    while (sx - ref_px > dsW * 0.5) sx -= dsW;
                    while (sx - ref_px < -dsW * 0.5) sx += dsW;
                }
                min_px = std::min(min_px, sx);
                max_px = std::max(max_px, sx);
            }
        }
    }

    if (max_px < min_px || min_px > 1e14) { 
        min_px = 0; max_px = dsW - 1;
        min_py = 0; max_py = dsH - 1;
    }

    int pad = 6; // Padding for Lanczos/Mitchell interpolation
    int x0 = (int)std::floor(min_px) - pad;
    int x1 = (int)std::ceil(max_px) + pad;
    int y0 = (int)std::floor(min_py) - pad;
    int y1 = (int)std::ceil(max_py) + pad;

    // Clamp Y to raster extent
    y0 = std::clamp(y0, 0, dsH - 1);
    y1 = std::clamp(y1, 0, dsH - 1);
    if (y1 < y0) std::swap(y0, y1);
    int rH = y1 - y0 + 1;

    int rW = 0;
    if (poCT) {
        // Projected raster: clamp X strictly to [0, dsW - 1]
        x0 = std::clamp(x0, 0, dsW - 1);
        x1 = std::clamp(x1, 0, dsW - 1);
        if (x1 < x0) std::swap(x0, x1);
        rW = x1 - x0 + 1;
    } else {
        // Geographic raster: allow horizontal wrap across seam [0, dsW).
        // If a chunk spans more than half the globe (e.g. a coarse polar chunk covering all 360 deg),
        // load the full width so unwrapping cannot leave a narrow missing longitude wedge.
        rW = x1 - x0 + 1;
        if (rW >= dsW / 2) {
            x0 = 0;
            rW = dsW;
        } else {
            while (x0 < 0) x0 += dsW;
            while (x0 >= dsW) x0 -= dsW;
        }
    }

    if (rW > 0 && rH > 0) {
        try {
            state.buffer.resize((size_t)rW * rH * bands);

            if (debug_mode && (cOff == 0 && rOff == 0)) {
                std::cout << "[DEBUG] Buffering " << name << " (" << rW << "x" << rH << ") @ " << x0 << "," << y0 << (poCT ? " [PROJ]" : " [GEOG]") << std::endl;
            }

            bool ok = true;
            if (poCT || x0 + rW <= dsW) {
                for (int b = 0; b < bands; ++b) {
                    if (ds->GetRasterBand(b + 1)->RasterIO(GF_Read, x0, y0, rW, rH,
                                                           state.buffer.data() + b, rW, rH,
                                                           GDT_Float32,
                                                           (GSpacing)bands * sizeof(float),
                                                           (GSpacing)rW * bands * sizeof(float)) != CE_None)
                    {
                        ok = false;
                    }
                }
            } else {
                // Split read across horizontal wrap seam (e.g. Face 3 antimeridian or non--180 origin)
                int w1 = dsW - x0;
                int w2 = rW - w1;
                for (int b = 0; b < bands; ++b) {
                    CPLErr e1 = ds->GetRasterBand(b + 1)->RasterIO(GF_Read, x0, y0, w1, rH,
                                                                   state.buffer.data() + b, w1, rH,
                                                                   GDT_Float32,
                                                                   (GSpacing)bands * sizeof(float),
                                                                   (GSpacing)rW * bands * sizeof(float));
                    CPLErr e2 = ds->GetRasterBand(b + 1)->RasterIO(GF_Read, 0, y0, w2, rH,
                                                                   state.buffer.data() + (size_t)w1 * bands + b, w2, rH,
                                                                   GDT_Float32,
                                                                   (GSpacing)bands * sizeof(float),
                                                                   (GSpacing)rW * bands * sizeof(float));
                    if (e1 != CE_None || e2 != CE_None) ok = false;
                }
            }

            if (ok) {
                state.width = rW;
                state.height = rH;
                state.x0 = x0;
                state.y0 = y0;
            } else {
                state.Clear();
                std::cerr << "[WARN] Buffered Read Failed for " << name << "!" << std::endl;
            }
        } catch (const std::exception& e) {
            std::cerr << "[ERR] Buffer Alloc Failed for " << name << ": " << e.what() << std::endl;
            state.Clear();
        }
    }
}
