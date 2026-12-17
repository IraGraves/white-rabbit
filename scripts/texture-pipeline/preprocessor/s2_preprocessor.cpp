#include "gdal_priv.h"
#include "gdalwarper.h" 
#include "cpl_conv.h" 
#include "ogr_spatialref.h"
#include <iostream>
#include <vector>
#include <string>
#include <cmath>
#include <algorithm>
#include <omp.h>
#include <chrono>
#include <thread>
#include <fstream>
#include <iomanip>
#include <cstdio>
#include <sys/stat.h>

#include "S2Math.h"
#include "Resampling.h"
#include "S2Topology.h"
#include "S2Analysis.h" // [NEW]
#include "S2Padding.h"
#include "S2VRT.h"
#include "S2Buffering.h"
// ... (rest of code)

// Global debug flag (extern in modules)
bool debug_mode = false;

int main(int argc, char* argv[]) {
    auto start_time = std::chrono::high_resolution_clock::now();
    if (argc < 4) {
        std::cout << "Usage: s2_preprocessor <input.tif> <output_prefix> <max_zoom> [tile_size=512]" << std::endl;
        return 1;
    }

    const char* input_path = argv[1];
    const std::string out_prefix = argv[2];
    int max_zoom = std::stoi(argv[3]);
    int tile_size = (argc >= 5) ? std::stoi(argv[4]) : 512;
    std::string compression = (argc >= 6) ? argv[5] : "LZW";
    std::string predictor = (argc >= 7) ? argv[6] : "2"; 
    std::string resCmd = (argc >= 8) ? argv[7] : "BILINEAR";
    std::string modeStr = (argc >= 9) ? argv[8] : "VERTEX"; 
    std::string cacheMax = (argc >= 10) ? argv[9] : "512"; 
    int skipFaces = (argc >= 11) ? std::stoi(argv[10]) : 0;
    std::string coordMode = (argc >= 12) ? argv[11] : "GEODETIC";
    std::string outFmt = (argc >= 13) ? argv[12] : "FLOAT32";
    double userSemiMajor = (argc >= 14) ? std::stod(argv[13]) : 0;
    double userSemiMinor = (argc >= 15) ? std::stod(argv[14]) : 0;
    int max_zoom_pole = (argc >= 17) ? std::stoi(argv[16]) : max_zoom;
    // argv[17] is debug
    // argv[18] is ssaa
    // argv[19] is ssaa_pole
    // argv[20] is clean_output
    // argv[21] is input_north
    // argv[22] is input_south
    double userScale = (argc >= 24) ? std::stod(argv[23]) : 1.0;
    
    // [NEW] Analysis Mode
    bool analyze_mode = (argc >= 25) && (std::string(argv[24]) == "1");
    if (analyze_mode) {
        // We need input_north/south now
         std::string input_north = (argc >= 22) ? argv[21] : "";
         std::string input_south = (argc >= 23) ? argv[22] : "";
         // Call Analyze
         AnalyzeInput(input_path, input_north, input_south, max_zoom, max_zoom_pole, tile_size);
         return 0;
    }

    std::setvbuf(stdout, NULL, _IONBF, 0);
    std::setvbuf(stderr, NULL, _IONBF, 0);

    debug_mode = (argc >= 18) && (std::string(argv[17]) == "1");

    bool clean_output = (argc >= 21) && (std::string(argv[20]) == "1");

    // --- AUTO-CLEANUP ---
    if (clean_output) {
        if (debug_mode) std::cout << "[INFO] Cleaning previous generation artifacts..." << std::endl;
        std::remove((out_prefix + ".vrt").c_str());
        std::remove((out_prefix + "_horizontal_strips.tif").c_str());
        std::remove((out_prefix + "_vertical_strips.tif").c_str());
        for(int f=0; f<6; ++f) {
            std::remove((out_prefix + "_face" + std::to_string(f) + ".tif").c_str());
            std::remove((out_prefix + "_face" + std::to_string(f) + ".vrt").c_str());
            for(int z=1; z<=15; ++z) {
                std::remove((out_prefix + "_face" + std::to_string(f) + "_ovr" + std::to_string(z) + ".vrt").c_str());
                std::remove((out_prefix + "_face" + std::to_string(f) + "_ovr" + std::to_string(z) + ".vrt.ovr").c_str()); 
            }
        }
    } else {
        if (debug_mode) std::cout << "[INFO] Keeping existing files (Cleanup disabled)." << std::endl;
    }

    bool isPixelCentered = (modeStr == "PIXEL" || modeStr == "pixel" || modeStr == "PIXEL_GREY" || modeStr == "PIXEL_GRAY");
    bool isGeodetic = (coordMode == "GEODETIC" || coordMode == "geodetic" || coordMode == "true" || coordMode == "1");
    bool isOut16 = (outFmt == "UINT16" || outFmt == "uint16" || outFmt == "16");
    bool isOut8 = (outFmt == "BYTE" || outFmt == "byte" || outFmt == "8" || outFmt == "UINT8");
    double offset = isPixelCentered ? 0.5 : 0.0;
    
    if (debug_mode) std::cout << "[DEBUG] Starting s2_preprocessor..." << std::endl;
    if (debug_mode) std::cout << "[DEBUG] Args: Input=" << input_path << ", Output=" << out_prefix << ", Zoom=" << max_zoom << std::endl;
    
    // Load Topology (now from module)
    LoadTopology("s2_topology.json");
    
    if (debug_mode) std::cout << "[DEBUG] Cache Config: " << cacheMax << std::endl;
    if (skipFaces > 0) std::cout << "[INFO] Skipping first " << skipFaces << " faces." << std::endl;
    if (skipFaces >= 6) std::cout << "[INFO] Skipping ALL face generation (Existing faces will be used for VRT)." << std::endl;
    
    std::cout << "[INFO] Processing Mode: " << (isPixelCentered ? "Pixel Centered" : "Vertex Centered") << " (Offset: " << offset << ")" << std::endl;
    std::cout << "[INFO] Coordinate Mode: " << (isGeodetic ? "Geodetic (Ellipsoid)" : "Planetocentric (Sphere)") << std::endl;
    std::cout << "[INFO] Output Format: " << (isOut16 ? "UInt16" : (isOut8 ? "Byte" : "Float32")) << std::endl;
    
    Resample resampling = BILINEAR;
    std::string ovrMethod = "BILINEAR"; 
    
    std::string explicitOvr = (argc >= 16) ? argv[15] : "";
    
    if (resCmd == "BICUBIC") { resampling = BICUBIC; ovrMethod = "CUBIC"; }
    else if (resCmd == "LANCZOS") { resampling = LANCZOS; ovrMethod = "LANCZOS"; }
    else if (resCmd == "AVERAGE") { resampling = AVERAGE; ovrMethod = "AVERAGE"; }
    else if (resCmd == "NEAREST") { resampling = NEAREST; ovrMethod = "NEAREST"; }
    else if (resCmd == "MITCHELL") { 
        resampling = MITCHELL; 
        ovrMethod = "LANCZOS"; 
    }
    
    if (!explicitOvr.empty()) {
        ovrMethod = explicitOvr;
        std::cout << "[INFO] Overview Resampling Override: " << ovrMethod << std::endl;
    }

    int ssaaGlobal = (argc >= 19) ? std::stoi(argv[18]) : 1;
    int ssaaPole = (argc >= 20) ? std::stoi(argv[19]) : ssaaGlobal; 
    if (ssaaGlobal < 1) ssaaGlobal = 1;
    if (ssaaPole < 1) ssaaPole = 1;
    
    if (ssaaGlobal > 1 || ssaaPole > 1) {
        std::cout << "[INFO] SSAA Enabled. Global: " << ssaaGlobal << "x (" << (ssaaGlobal*ssaaGlobal) << " samples), Pole: " << ssaaPole << "x (" << (ssaaPole*ssaaPole) << " samples)" << std::endl;
    }

    GDALAllRegister();
    CPLSetConfigOption("GDAL_NUM_THREADS", "ALL_CPUS");
    CPLSetConfigOption("GDAL_CACHEMAX", cacheMax.c_str());
    CPLSetConfigOption("GDAL_DISABLE_READDIR_ON_OPEN", "YES");
    CPLSetConfigOption("VSI_CACHE", "YES");
    CPLSetConfigOption("VSI_CACHE_SIZE", "10000000"); 
    CPLSetConfigOption("COMPRESS_OVERVIEW", "LZW");
    CPLSetConfigOption("TIFF_OVERVIEW_BLOCKSIZE", "512");
    CPLSetConfigOption("INTERLEAVE_OVERVIEW", "PIXEL");
    // Helper: JP2 (OpenJPEG) is ~20x slower for random chunk reads than tiled GeoTIFF.
    // Automatically convert & cache .jp2 inputs as a sidecar tiled .tif (reused on future runs).
    auto open_fast_dataset = [&](const std::string& path, const char* label) -> GDALDataset* {
        if (path.empty()) return nullptr;
        std::string lower = path;
        std::transform(lower.begin(), lower.end(), lower.begin(), [](unsigned char c) { return (char)std::tolower(c); });
        if (lower.size() > 4 && lower.substr(lower.size() - 4) == ".jp2") {
            std::string tifPath = path.substr(0, path.size() - 4) + ".tif";
            struct stat st;
            if (stat(tifPath.c_str(), &st) == 0 && st.st_size > 1024) {
                std::cout << "[INFO] Using cached tiled GeoTIFF for " << label << ": " << tifPath << std::endl;
                return (GDALDataset*)GDALOpen(tifPath.c_str(), GA_ReadOnly);
            }
            GDALDataset* jp2DS = (GDALDataset*)GDALOpen(path.c_str(), GA_ReadOnly);
            if (!jp2DS) return nullptr;
            std::cout << "[INFO] Converting JP2 " << label << " to fast tiled GeoTIFF: " << tifPath << " ..." << std::endl;
            GDALDriver* gtiffDrv = GetGDALDriverManager()->GetDriverByName("GTiff");
            const char* copyOpts[] = { "TILED=YES", "BLOCKXSIZE=512", "BLOCKYSIZE=512", "COMPRESS=LZW", "PREDICTOR=2", "NUM_THREADS=ALL_CPUS", "BIGTIFF=IF_NEEDED", nullptr };
            GDALDataset* tifDS = gtiffDrv ? gtiffDrv->CreateCopy(tifPath.c_str(), jp2DS, FALSE, (char**)copyOpts, nullptr, nullptr) : nullptr;
            if (tifDS) {
                GDALClose(tifDS);
                GDALClose(jp2DS);
                std::cout << "[SUCCESS] Cached tiled GeoTIFF ready: " << tifPath << std::endl;
                return (GDALDataset*)GDALOpen(tifPath.c_str(), GA_ReadOnly);
            }
            std::cerr << "[WARN] JP2->TIF cache failed for " << label << ", reading JP2 directly." << std::endl;
            return jp2DS;
        }
        return (GDALDataset*)GDALOpen(path.c_str(), GA_ReadOnly);
    };

    GDALDataset* poSrcDS = open_fast_dataset(input_path, "Primary");
    if (!poSrcDS) {
        std::cerr << "Failed to open " << input_path << std::endl;
        return 1;
    }

    int srcW = poSrcDS->GetRasterXSize();
    int srcH = poSrcDS->GetRasterYSize();

    // --- Auto-Reprojection Logic ---
    GDALDataset* poRawDS = poSrcDS; 
    const OGRSpatialReference* poSRS = poSrcDS->GetSpatialRef();
    bool needReprojection = false;
    
    if (poSRS) {
        if (!poSRS->IsGeographic()) { 
             needReprojection = true;
             std::cout << "[WARN] Input is PROJCS. Auto-Reprojecting to GeogCS..." << std::endl;
        }
    }

    char *pszDstWKT = NULL;
    if (needReprojection) {
        OGRSpatialReference oDstSRS;
        if (poSRS && oDstSRS.CopyGeogCSFrom(poSRS) == OGRERR_NONE) {
            std::cout << "[INFO] Using underlying Geographic Datum from source." << std::endl;
        } else {
             std::cout << "[WARN] Could not derive GeogCS from source. Defaulting to WGS84." << std::endl;
             oDstSRS.SetWellKnownGeogCS("WGS84");
        }
        oDstSRS.exportToWkt(&pszDstWKT);
        
        int nRawBands = poRawDS->GetRasterCount();
        for(int b=1; b<=nRawBands; ++b) {
            poRawDS->GetRasterBand(b)->DeleteNoDataValue();
        }

        GDALDataset* poWarpedDS = (GDALDataset*)GDALAutoCreateWarpedVRT(
            poRawDS, NULL, pszDstWKT, GRA_Lanczos, 0.0, NULL
        );
        CPLFree(pszDstWKT);

        if (poWarpedDS) {
            std::cout << "[SUCCESS] Auto-Reprojection VRT Created." << std::endl;
            int warpedBands = poWarpedDS->GetRasterCount();
            for (int b = 1; b <= warpedBands; ++b) poWarpedDS->GetRasterBand(b)->DeleteNoDataValue();
            poSrcDS = poWarpedDS;
            srcW = poSrcDS->GetRasterXSize();
            srcH = poSrcDS->GetRasterYSize();
            std::cout << "       New Virtual Dimensions: " << srcW << "x" << srcH << std::endl;
        } else {
             std::cerr << "[ERROR] Auto-Reprojection failed!" << std::endl;
        }
    }

    int bands = poSrcDS->GetRasterCount();
    GDALDataType dataType = poSrcDS->GetRasterBand(1)->GetRasterDataType();

    {
         std::ifstream in(input_path, std::ifstream::ate | std::ifstream::binary);
         long long fileSize = in.tellg(); 
         double mb = (double)fileSize / (1024.0 * 1024.0);
         std::cout << "[INFO] Verified Input: " << input_path << " (" << mb << " MB)" << std::endl;
    }
    
    double noData = -32768.0; 
    int hasNoData = 0;
    noData = poSrcDS->GetRasterBand(1)->GetNoDataValue(&hasNoData);
    if (needReprojection && hasNoData) hasNoData = 0;

    double adfGT[6];
    if (poSrcDS->GetGeoTransform(adfGT) != CE_None) {
        std::cout << "[WARN] Source dataset has no GeoTransform! Assuming global map." << std::endl;
        adfGT[0] = -180.0; adfGT[1] = 360.0 / srcW; adfGT[2] = 0.0;
        adfGT[3] = 90.0; adfGT[4] = 0.0; adfGT[5] = -180.0 / srcH;
    }
    
    poSRS = poSrcDS->GetSpatialRef();
    double semiMajor = 0, semiMinor = 0;
    if (poSRS) {
        semiMajor = poSRS->GetSemiMajor();
        semiMinor = poSRS->GetSemiMinor();
    }
    if (userSemiMajor > 0) semiMajor = userSemiMajor;
    if (userSemiMinor > 0) semiMinor = userSemiMinor;
    if (semiMajor < 1000.0) {
        semiMajor = 1738140.0; semiMinor = 1735970.0;
    }
    std::cout << "[INFO] Using Radii: A=" << semiMajor << " B=" << semiMinor << std::endl;

    // --- Polar Input Setup ---
    std::string input_north = (argc >= 22) ? argv[21] : "";
    std::string input_south = (argc >= 23) ? argv[22] : "";
    
    GDALDataset* poSrcNorthDS = nullptr;
    double adfGTNorth[6];
    if (!input_north.empty()) {
        poSrcNorthDS = open_fast_dataset(input_north, "North Polar");
        if (poSrcNorthDS) {
            if (poSrcNorthDS->GetGeoTransform(adfGTNorth) != CE_None) {
                std::cerr << "[WARN] North input has no GeoTransform. Ignoring." << std::endl;
                GDALClose(poSrcNorthDS); poSrcNorthDS = nullptr;
            } else {
                std::cout << "[INFO] Combined Source: North Polar included." << std::endl;
            }
        }
    }

    GDALDataset* poSrcSouthDS = nullptr;
    double adfGTSouth[6];
    if (!input_south.empty()) {
        poSrcSouthDS = open_fast_dataset(input_south, "South Polar");
        if (poSrcSouthDS) {
             if (poSrcSouthDS->GetGeoTransform(adfGTSouth) != CE_None) {
                std::cerr << "[WARN] South input has no GeoTransform. Ignoring." << std::endl;
                GDALClose(poSrcSouthDS); poSrcSouthDS = nullptr;
            } else {
                std::cout << "[INFO] Combined Source: South Polar included." << std::endl;
            }
        }
    }

    double demMin = 1e30, demMax = -1e30;
    bool isNormalized = false;
    double unitScale = 1.0; 

    const char* pszMin = poSrcDS->GetMetadataItem("DEM_MIN");
    const char* pszMax = poSrcDS->GetMetadataItem("DEM_MAX");
    const char* pszNormalized = poSrcDS->GetMetadataItem("DEM_NORMALIZED");
    const char* pszUnit = poSrcDS->GetMetadataItem("DEM_UNIT");

    if (pszMin && pszMax) {
        demMin = std::stod(pszMin);
        demMax = std::stod(pszMax);
        if (pszNormalized && std::string(pszNormalized) == "1") isNormalized = true;
    } else if (isOut16) {
        std::cout << "[PASS 0] Scanning source for min/max elevation..." << std::endl;
        int num_threads = omp_get_max_threads();
        std::vector<double> thread_min(num_threads, 1e30);
        std::vector<double> thread_max(num_threads, -1e30);

        #pragma omp parallel
        {
            int tid = omp_get_thread_num();
            std::vector<float> scanBuf(srcW);
            #pragma omp for
            for (int r = 0; r < srcH; ++r) {
                #pragma omp critical
                {
                    poSrcDS->GetRasterBand(1)->RasterIO(GF_Read, 0, r, srcW, 1, scanBuf.data(), srcW, 1, GDT_Float32, 0, 0);
                }
                for (int c = 0; c < srcW; ++c) {
                    float val = scanBuf[c];
                    if (val > -100000) { 
                        if (val < thread_min[tid]) thread_min[tid] = val;
                        if (val > thread_max[tid]) thread_max[tid] = val;
                    }
                }
            }
        }
        for (int i = 0; i < num_threads; ++i) {
            if (thread_min[i] < demMin) demMin = thread_min[i];
            if (thread_max[i] > demMax) demMax = thread_max[i];
        }
        std::cout << "[INFO] Scanned Range: " << demMin << " to " << demMax << std::endl;
    }
    
    if (pszUnit && std::string(pszUnit) == "km") unitScale = 1000.0;
    
    // Apply user defined scale
    if (userScale != 1.0) {
        unitScale *= userScale;
        if (debug_mode) std::cout << "[INFO] Applying User Scale Factor: " << userScale << std::endl;
    }

    demMin *= unitScale;
    demMax *= unitScale;

    long long targetRes = (long long)std::pow(2, max_zoom) * tile_size;
    
    // Dual Resolution
    long long widthEquator = targetRes;
    long long widthPole = (long long)std::pow(2, max_zoom_pole) * tile_size;
    
    std::vector<int> faceWidths(6);
    for(int f=0; f<6; ++f) {
        faceWidths[f] = (int)((f == 2 || f == 5) ? widthPole : widthEquator);
    }
    
    std::cout << "[INFO] Target Resolution per Face:" << std::endl;
    std::cout << "       Equator: " << widthEquator << "x" << widthEquator << " (Z" << max_zoom << ")" << std::endl;
    std::cout << "       Poles:   " << widthPole << "x" << widthPole << " (Z" << max_zoom_pole << ")" << std::endl;

    // --- Core Face Generation Loop ---
    GDALDriver* poDriver = GetGDALDriverManager()->GetDriverByName("GTiff");
    std::string comp_opt = "COMPRESS=" + compression;
    std::string pred_opt = "PREDICTOR=" + predictor;
    const char* pszOptions[] = { "TILED=YES", comp_opt.c_str(), "BIGTIFF=YES", pred_opt.c_str(), "BLOCKXSIZE=512", "BLOCKYSIZE=512", "NUM_THREADS=ALL_CPUS", nullptr };

    // --- Init Buffer Manager ---
    GDALDataType finalOutType = GDT_Float32;
    if (isOut16) finalOutType = GDT_UInt16;
    else if (isOut8 || dataType == GDT_Byte) finalOutType = GDT_Byte;

    BufferManager bufferManager(poSrcDS, poSrcNorthDS, poSrcSouthDS, 
                                adfGT, adfGTNorth, adfGTSouth, 
                                false, srcW, srcH);

    for (int face = skipFaces; face < 6; ++face) {
        std::cout << "[INFO] Starting Processing Face " << face << "..." << std::endl;
        int currentFaceW = faceWidths[face];
        long long finalWidth = (long long)currentFaceW; 
        
        int ssaaFactor = (face == 2 || face == 5) ? ssaaPole : ssaaGlobal; 

        auto face_start = std::chrono::high_resolution_clock::now();
        std::string out_path = out_prefix + "_face" + std::to_string(face) + ".tif";
        
        // Delete Loop (fallback to std::remove so truncated/corrupt files from aborted runs are also cleared)
        CPLPushErrorHandler(CPLQuietErrorHandler);
        bool deleted = false;
        for (int attempt = 0; attempt < 5; ++attempt) {
            CPLErr err = poDriver->Delete(out_path.c_str());
            if (err == CE_None) { deleted = true; break; }
            if (std::remove(out_path.c_str()) == 0) { deleted = true; break; }
            struct stat buffer;
            if (stat(out_path.c_str(), &buffer) != 0) { deleted = true; break; }
            std::this_thread::sleep_for(std::chrono::milliseconds(500));
        }
        CPLPopErrorHandler();
        
        if (!deleted) {
             std::cerr << "\n[CRITICAL ERROR] Failed to delete output file: " << out_path << std::endl;
             return 1;
        }

        GDALDataset* poDstDS = poDriver->Create(out_path.c_str(), (int)finalWidth, (int)finalWidth, bands, finalOutType, (char**)pszOptions);
        if (!poDstDS) {
            std::cerr << "Failed to create " << out_path << std::endl;
            return 1;
        }
        poDstDS->SetMetadataItem("S2_MODE", isPixelCentered ? "PIXEL" : "VERTEX");
        if (demMin != 0 || demMax != 0) {
            poDstDS->SetMetadataItem("DEM_MIN", std::to_string(demMin).c_str());
            poDstDS->SetMetadataItem("DEM_MAX", std::to_string(demMax).c_str());
            poDstDS->SetMetadataItem("DEM_UNIT", "m");
            if (isOut16) poDstDS->SetMetadataItem("DEM_NORMALIZED", "1");
        }
        
        if (hasNoData) {
            for (int b = 1; b <= bands; ++b) poDstDS->GetRasterBand(b)->SetNoDataValue(noData);
        } else {
             for (int b = 1; b <= bands; ++b) poDstDS->GetRasterBand(b)->DeleteNoDataValue();
        }
        
        int chunkSize = 512;
        long long totalPixels = (long long)finalWidth * finalWidth;
        long long processedPixels = 0;

        // --- Processing Blocks ---
        for (int rOff = 0; rOff < finalWidth; rOff += chunkSize) {
            for (int cOff = 0; cOff < finalWidth; cOff += chunkSize) {
                int h = (int)std::min((long long)chunkSize, finalWidth - rOff);
                int w = (int)std::min((long long)chunkSize, finalWidth - cOff);
                
                // Bounds calc ... (simplified for brevity but essential logic same as original)
                double chunkMinLat = 100, chunkMaxLat = -100;
                double chunkMinLon = 400, chunkMaxLon = -400; 
                
                for (int u_rel : {0, w/2, w}) {
                    for (int v_rel : {0, h/2, h}) {
                        double u = (double)(cOff + u_rel) / (double)finalWidth;
                        double v = 1.0 - (double)(rOff + v_rel) / (double)finalWidth;
                        Point3D p = face_uv_to_xyz(face, u, v);
                        double lat, lon; xyz_to_latlon(p, semiMajor, semiMinor, lat, lon, isGeodetic);
                        chunkMinLat = std::min(chunkMinLat, lat);
                        chunkMaxLat = std::max(chunkMaxLat, lat);
                        chunkMinLon = std::min(chunkMinLon, lon);
                        chunkMaxLon = std::max(chunkMaxLon, lon);
                    }
                }

                // --- Load Caches via Manager ---
                if (!bufferManager.LoadBuffersForChunk(face, cOff, rOff, w, h, (int)finalWidth,
                                                chunkMinLat, chunkMaxLat, 
                                                chunkMinLon, chunkMaxLon,
                                                semiMajor, semiMinor, isGeodetic,
                                                bands, debug_mode))
                {
                    std::cerr << "[ERROR] Failed to load buffers for chunk (Face " << face << ", Offset " << cOff << "," << rOff << "). Exiting to prevent bad data." << std::endl;
                    if (poDstDS) GDALClose((GDALDatasetH)poDstDS);
                    GDALClose(poSrcDS);
                    if (poSrcNorthDS) GDALClose(poSrcNorthDS);
                    if (poSrcSouthDS) GDALClose(poSrcSouthDS);
                    return 1;
                }

                size_t outBufSize = (size_t)w * h * bands;
                std::vector<float> outBuffer(outBufSize);

                const BufferState& primBuf = bufferManager.GetPrimary();
                const BufferState& secBuf = bufferManager.GetSecondary();

                #pragma omp parallel
                {
                    // Thread-local cloned coordinate transformations (OGRCoordinateTransformation is NOT thread-safe!)
                    auto ctDeleter = [](OGRCoordinateTransformation* p) {
                        if (p) OGRCoordinateTransformation::DestroyCT(p);
                    };
                    std::unique_ptr<OGRCoordinateTransformation, decltype(ctDeleter)> primCT(
                        primBuf.poCT ? primBuf.poCT->Clone() : nullptr, ctDeleter);
                    std::unique_ptr<OGRCoordinateTransformation, decltype(ctDeleter)> secCT(
                        secBuf.poCT ? secBuf.poCT->Clone() : nullptr, ctDeleter);

                    auto isNoDataVal = [](float v, const BufferState* tgt) -> bool {
                        if (!std::isfinite(v)) return true;
                        if (!tgt->hasNoData) return false;
                        if (tgt->noData < -1e30 && v < -1e30f) return true;
                        return std::fabs((double)v - tgt->noData) <= 1e-5 * std::max(1.0, std::fabs(tgt->noData));
                    };

                    auto sample_from_buffer = [&](const BufferState* tgt, OGRCoordinateTransformation* ct,
                                                  double s_lat, double s_lon, std::vector<float>& samp_res) -> bool {
                        if (tgt->IsEmpty()) return false;

                        double tx = s_lon;
                        double ty = s_lat;

                        if (tgt->isProjected) {
                            if (!ct || !ct->Transform(1, &tx, &ty)) return false;
                        }

                        double samp_px = (tx - tgt->adfGT[0]) / tgt->adfGT[1] - 0.5;
                        double samp_py = (ty - tgt->adfGT[3]) / tgt->adfGT[5] - 0.5;

                        if (!tgt->isProjected) {
                            while (samp_px < 0.0) samp_px += tgt->srcW;
                            while (samp_px >= tgt->srcW) samp_px -= tgt->srcW;
                        }

                        double lx = samp_px - tgt->x0;
                        if (!tgt->isProjected && lx < -0.5) lx += tgt->srcW;
                        double ly = samp_py - tgt->y0;

                        if (lx < -0.5 || lx > tgt->width - 0.5 || ly < -0.5 || ly > tgt->height - 0.5) {
                            return false;
                        }

                        const float* buf = tgt->buffer.data();
                        int bufW = tgt->width;
                        int bufH = tgt->height;

                        if (resampling == NEAREST) {
                            int x0 = std::clamp((int)std::round(lx), 0, bufW - 1);
                            int y0 = std::clamp((int)std::round(ly), 0, bufH - 1);
                            float v0 = buf[(y0 * bufW + x0) * bands];
                            if (isNoDataVal(v0, tgt)) return false;
                            for (int b = 0; b < bands; ++b) samp_res[b] = buf[(y0 * bufW + x0) * bands + b];
                            return true;
                        }

                        // High-order separable kernel (Mitchell / Bicubic / Lanczos) with NoData guard
                        if (resampling == MITCHELL || resampling == BICUBIC || resampling == LANCZOS) {
                            int radius = (resampling == LANCZOS) ? 3 : 2;
                            int ix = (int)std::floor(lx);
                            int iy = (int)std::floor(ly);
                            float fx = (float)(lx - ix);
                            float fy = (float)(ly - iy);

                            float wx[6], wy[6];
                            int kSize = radius * 2;
                            for (int k = 0; k < kSize; ++k) {
                                float dx = (float)(k - radius + 1) - fx;
                                float dy = (float)(k - radius + 1) - fy;
                                if (resampling == LANCZOS) {
                                    wx[k] = lanczos(dx);
                                    wy[k] = lanczos(dy);
                                } else {
                                    wx[k] = mitchell_netravali(dx);
                                    wy[k] = mitchell_netravali(dy);
                                }
                            }

                            bool hitNoData = false;
                            double wSum = 0.0;
                            double acc[8] = {0};
                            for (int ky = 0; ky < kSize && !hitNoData; ++ky) {
                                int py_c = std::clamp(iy + ky - radius + 1, 0, bufH - 1);
                                float wyv = wy[ky];
                                for (int kx = 0; kx < kSize; ++kx) {
                                    int px_c = std::clamp(ix + kx - radius + 1, 0, bufW - 1);
                                    size_t idx = ((size_t)py_c * bufW + px_c) * bands;
                                    if (isNoDataVal(buf[idx], tgt)) {
                                        hitNoData = true;
                                        break;
                                    }
                                    double wxy = (double)wx[kx] * (double)wyv;
                                    wSum += wxy;
                                    for (int b = 0; b < bands; ++b) acc[b] += buf[idx + b] * wxy;
                                }
                            }

                            if (!hitNoData && std::fabs(wSum) > 1e-6) {
                                for (int b = 0; b < bands; ++b) samp_res[b] = (float)(acc[b] / wSum);
                                return true;
                            }
                            // Fall through to bilinear check if high-order window touched NoData border
                        }

                        // Bilinear (with NoData check)
                        double clx = std::clamp(lx, 0.0, (double)(bufW - 1));
                        double cly = std::clamp(ly, 0.0, (double)(bufH - 1));
                        int x0 = (int)std::floor(clx);
                        int y0 = (int)std::floor(cly);
                        int x1 = std::min(x0 + 1, bufW - 1);
                        int y1 = std::min(y0 + 1, bufH - 1);
                        float dx = (float)(clx - x0);
                        float dy = (float)(cly - y0);

                        float w00 = (1.f - dx) * (1.f - dy);
                        float w10 = dx * (1.f - dy);
                        float w01 = (1.f - dx) * dy;
                        float w11 = dx * dy;

                        size_t i00 = ((size_t)y0 * bufW + x0) * bands;
                        size_t i10 = ((size_t)y0 * bufW + x1) * bands;
                        size_t i01 = ((size_t)y1 * bufW + x0) * bands;
                        size_t i11 = ((size_t)y1 * bufW + x1) * bands;

                        if (isNoDataVal(buf[i00], tgt) || isNoDataVal(buf[i10], tgt) ||
                            isNoDataVal(buf[i01], tgt) || isNoDataVal(buf[i11], tgt)) {
                            return false;
                        }

                        for (int b = 0; b < bands; ++b) {
                            samp_res[b] = buf[i00 + b] * w00 + buf[i10 + b] * w10 +
                                          buf[i01 + b] * w01 + buf[i11 + b] * w11;
                        }
                        return true;
                    };

                    auto sample_point = [&](double s_lat, double s_lon, std::vector<float>& samp_res) {
                        // Prefer polar dataset strictly outside +-60 deg, equator inside +-60 deg, with automatic fallback
                        bool preferPolar = (s_lat > 60.0 || s_lat < -60.0);
                        bool primIsPolar = (primBuf.isNorthPole || primBuf.isSouthPole);
                        bool primFirst = (preferPolar == primIsPolar) || secBuf.IsEmpty();

                        const BufferState* firstBuf = primFirst ? &primBuf : &secBuf;
                        OGRCoordinateTransformation* firstCT = primFirst ? primCT.get() : secCT.get();
                        const BufferState* secondBuf = primFirst ? &secBuf : &primBuf;
                        OGRCoordinateTransformation* secondCT = primFirst ? secCT.get() : primCT.get();

                        if (sample_from_buffer(firstBuf, firstCT, s_lat, s_lon, samp_res)) return;
                        if (sample_from_buffer(secondBuf, secondCT, s_lat, s_lon, samp_res)) return;

                        for (int b = 0; b < bands; ++b) samp_res[b] = 0.0f;
                    };

                    std::vector<float> accum(bands, 0.0f);
                    std::vector<float> sampleVal(bands);

                    #pragma omp for schedule(static)
                    for (int j = 0; j < h; ++j) {
                        for (int i = 0; i < w; ++i) {
                            std::fill(accum.begin(), accum.end(), 0.0f);

                            // SSAA Loop
                            for (int sy = 0; sy < ssaaFactor; ++sy) {
                                for (int sx = 0; sx < ssaaFactor; ++sx) {
                                    double sub_u = (double)(cOff + i + offset + (sx + 0.5) / ssaaFactor - 0.5) / (double)finalWidth;
                                    double sub_v = 1.0 - (double)(rOff + j + offset + (sy + 0.5) / ssaaFactor - 0.5) / (double)finalWidth;
                                    Point3D sub_p = face_uv_to_xyz(face, sub_u, sub_v);
                                    double sub_lat, sub_lon;
                                    xyz_to_latlon(sub_p, semiMajor, semiMinor, sub_lat, sub_lon, isGeodetic);

                                    sample_point(sub_lat, sub_lon, sampleVal);
                                    for (int b = 0; b < bands; ++b) accum[b] += sampleVal[b];
                                }
                            }

                            float invSamples = 1.0f / (ssaaFactor * ssaaFactor);
                            for (int b = 0; b < bands; ++b) {
                                float val = accum[b] * invSamples;
                                if (isNormalized) val = (float)(demMin + (double)(val / 65535.f) * (demMax - demMin));
                                val *= (float)unitScale;
                                if (finalOutType == GDT_Byte) val = std::clamp(val, 0.f, 255.f);
                                outBuffer[(j * w + i) * bands + b] = val;
                            }
                        }
                    }
                }

                if (finalOutType == GDT_UInt16) {
                    std::vector<uint16_t> outBuffer16(outBufSize);
                    #pragma omp parallel for
                    for (int i = 0; i < (int)outBufSize; ++i) {
                        double val = outBuffer[i];
                        double norm = (val - demMin) / (demMax - demMin);
                        norm = std::max(0.0, std::min(1.0, norm));
                        outBuffer16[i] = (uint16_t)(norm * 65535.0);
                    }
                    poDstDS->RasterIO(GF_Write, cOff, rOff, w, h, outBuffer16.data(), w, h, finalOutType, bands, nullptr, (GSpacing)bands * sizeof(uint16_t), (GSpacing)w * bands * sizeof(uint16_t), sizeof(uint16_t));
                } else if (finalOutType == GDT_Byte) {
                    std::vector<uint8_t> outBuffer8(outBufSize);
                    #pragma omp parallel for
                    for (int i = 0; i < (int)outBufSize; ++i) outBuffer8[i] = (uint8_t)std::clamp(outBuffer[i], 0.0f, 255.0f);
                    poDstDS->RasterIO(GF_Write, cOff, rOff, w, h, outBuffer8.data(), w, h, finalOutType, bands, nullptr, (GSpacing)bands * sizeof(uint8_t), (GSpacing)w * bands * sizeof(uint8_t), sizeof(uint8_t));
                } else {
                    poDstDS->RasterIO(GF_Write, cOff, rOff, w, h, outBuffer.data(), w, h, finalOutType, bands, nullptr, (GSpacing)bands * sizeof(float), (GSpacing)w * bands * sizeof(float), sizeof(float));
                }
                
                processedPixels += (long long)w * h;
                
                auto now = std::chrono::high_resolution_clock::now();
                std::chrono::duration<double> elapsed = now - face_start;
                double progress = (double)processedPixels / totalPixels;
                if ((processedPixels % (1024*1024) == 0) && progress < 1.0) { 
                    double total_est = elapsed.count() / progress;
                    int remaining = (int)(total_est - elapsed.count());
                    int h_rem = remaining / 3600; int m_rem = (remaining % 3600) / 60; int s_rem = remaining % 60;
                    std::cout << "[PROGRESS:Face" << face << "] Face " << face << ": " << (int)(progress * 100) << "% (ETA: " << h_rem << ":" << std::setw(2) << std::setfill('0') << m_rem << ":" << std::setw(2) << std::setfill('0') << s_rem << ")" << std::endl;
                }
            }
        }
        
        if (poDstDS) GDALClose((GDALDatasetH)poDstDS);
        std::cout << "[PROGRESS:Face" << face << "] Face " << face << ": 100% " << std::endl;
    }
    
    GDALClose(poSrcDS);
    if (poSrcNorthDS) GDALClose(poSrcNorthDS);
    if (poSrcSouthDS) GDALClose(poSrcSouthDS);
    
    // --- Padding & VRTs (Using Modules) ---
    int maxW = 0;
    for(int w : faceWidths) if(w > maxW) maxW = w;
    int maxP = maxW / 64; if (maxP < 2) maxP = 2;

    generate_padding_strips(out_prefix, faceWidths, bands);

    for(int f=0; f<6; ++f) {
         int w = faceWidths[f];
         int p = w / 64; if(p < 2) p = 2;
         create_padded_face_vrt(out_prefix, f, w, w, bands, finalOutType, p, maxP);
    }
    
    // --- Overviews ---
    std::cout << "[INFO] Building Overviews for VRTs..." << std::endl;
    std::vector<int> overviews;
    for (int z = 1; z <= max_zoom; ++z) overviews.push_back(1 << z);

    for(int f=0; f<6; ++f) {
        std::string vrt_path = out_prefix + "_face" + std::to_string(f) + ".vrt";
        GDALDataset* poVrtDS = (GDALDataset*)GDALOpen(vrt_path.c_str(), GA_ReadOnly);
        if (poVrtDS) {
            std::cout << "Building overviews for Face " << f << "..." << std::endl;
            OverviewProgressCtx ctx;
            ctx.face = f; ctx.lastPct = -1; ctx.startTime = std::chrono::high_resolution_clock::now();
            CPLSetConfigOption("COMPRESS_OVERVIEW", "LZW");
            
            if (ovrMethod == "MITCHELL") {
                poVrtDS->BuildOverviews("NEAREST", (int)overviews.size(), overviews.data(), 0, nullptr, OverviewProgressFunc, &ctx);
                GDALClose(poVrtDS);
                poVrtDS = (GDALDataset*)GDALOpen(vrt_path.c_str(), GA_Update);
                if(poVrtDS) {
                    GenerateMitchellOverviews(poVrtDS, overviews, f); // From Resampling.h
                    GDALClose(poVrtDS);
                }
            } else {
                poVrtDS->BuildOverviews(ovrMethod.c_str(), (int)overviews.size(), overviews.data(), 0, nullptr, OverviewProgressFunc, &ctx);
                GDALClose(poVrtDS);
            }
        }
    }
    
    // Generate Overview VRTs
    for (int f = 0; f < 6; ++f) {
        int w = faceWidths[f];
        int p = w / 64; if (p < 2) p = 2;
        int fullW = w + 2 * p;
        int fullH = w + 2 * p;
        for (int ovr = 1; ovr <= max_zoom; ++ovr) {
            create_overview_vrt(out_prefix, f, ovr, fullW, fullH, bands, finalOutType);
        }
    }

    auto end_time = std::chrono::high_resolution_clock::now();
    std::chrono::duration<double> elapsed = end_time - start_time;
    std::cout << "S2 Preprocessing Complete! Total Time: " << (int)(elapsed.count()) << "s" << std::endl;
    return 0;
}
