# backend/main.py
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
import cv2
import json
import os
import traceback

app = FastAPI()

# =============================
# CORS (for Vite dev server)
# =============================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============================
# Paths
# =============================
BASE_DIR = os.path.dirname(__file__)
WEB_DIR = os.path.join(BASE_DIR, "..", "web")
WEB_JSON_PATH = os.path.join(WEB_DIR, "floorplan.json")
DIST_DIR = os.path.join(BASE_DIR, "..", "dist")  # React build

os.makedirs(WEB_DIR, exist_ok=True)
os.makedirs(DIST_DIR, exist_ok=True)

# =============================
# OpenCV Extractor (your original code)
# =============================
def extract_floorplan(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape
    scale = 800.0 / max(h, w)
    resized = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    blurred = cv2.GaussianBlur(resized, (5,5), 0)
    _, th = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3,3))
    th = cv2.morphologyEx(th, cv2.MORPH_CLOSE, kernel, iterations=2)

    # Walls
    edges = cv2.Canny(th, 50, 150)
    lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=50, minLineLength=30, maxLineGap=15)
    walls = []
    if lines is not None:
        for line in lines:
            x1, y1, x2, y2 = line[0]
            walls.append([x1, y1, x2, y2])

    longest_px = max([np.hypot(x2-x1, y2-y1) for x1,y1,x2,y2 in walls], default=resized.shape[1])
    px_per_meter = longest_px / 10.0

    walls_m = []
    for x1, y1, x2, y2 in walls:
        walls_m.append({
            "from": [round(x1/px_per_meter, 2), round(y1/px_per_meter, 2)],
            "to":   [round(x2/px_per_meter, 2), round(y2/px_per_meter, 2)]
        })

    # Rooms
    contours, _ = cv2.findContours(th, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    rooms = []
    min_area = 1000
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area < min_area: continue
        x, y, w, h = cv2.boundingRect(cnt)
        if w/h < 0.3 or w/h > 3.3: continue
        rooms.append({
            "width": round(w/px_per_meter, 2),
            "depth": round(h/px_per_meter, 2),
            "position": [round(x/px_per_meter, 2), round(y/px_per_meter, 2)]
        })

    # Doors
    doors = []
    for x1, y1, x2, y2 in walls:
        if abs(y2-y1) < 2:
            x_start = int(min(x1,x2))
            x_end = int(max(x1,x2))
            y_scan = int(y1)
            gap_px = int(0.8 * px_per_meter)
            for xg in range(x_start, x_end-gap_px, 1):
                patch = th[y_scan-2:y_scan+2, xg:xg+gap_px]
                if cv2.countNonZero(patch) == 0:
                    doors.append({
                        "position": [round(xg/px_per_meter, 2), round(y_scan/px_per_meter, 2)],
                        "width": 0.8,
                        "height": 2.0
                    })
                    break
        elif abs(x2-x1) < 2:
            x_scan = int(x1)
            y_start = int(min(y1,y2))
            y_end = int(max(y1,y2))
            gap_px = int(0.8 * px_per_meter)
            for yg in range(y_start, y_end-gap_px, 1):
                patch = th[yg:yg+gap_px, x_scan-2:x_scan+2]
                if cv2.countNonZero(patch) == 0:
                    doors.append({
                        "position": [round(x_scan/px_per_meter, 2), round(yg/px_per_meter, 2)],
                        "width": 0.8,
                        "height": 2.0
                    })
                    break

    return {"walls": walls_m, "rooms": rooms, "doors": doors}

# =============================
# /extract → saves to floorplan.json
# =============================
@app.post("/extract")
async def extract(file: UploadFile = File(...)):
    try:
        content = await file.read()
        nparr = np.frombuffer(content, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if image is None:
            raise HTTPException(400, "Invalid image file")

        result = extract_floorplan(image)
        with open(WEB_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2)

        return JSONResponse(result)
    except Exception as e:
        print("Error:", traceback.format_exc())
        raise HTTPException(500, str(e))

# =============================
# /convert → returns JSON (for React)
# =============================
@app.post("/convert")
async def convert(file: UploadFile = File(...)):
    try:
        content = await file.read()
        nparr = np.frombuffer(content, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if image is None:
            raise HTTPException(400, "Invalid image file")

        result = extract_floorplan(image)
        # Optionally save to file too
        with open(WEB_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2)

        return JSONResponse(result)
    except Exception as e:
        print("Error:", traceback.format_exc())
        raise HTTPException(500, str(e))

# =============================
# Serve: React (dist) at /
# Serve: Three.js (web) at /viewer
# =============================
app.mount("/viewer", StaticFiles(directory=WEB_DIR, html=True), name="viewer")
app.mount("/", StaticFiles(directory=DIST_DIR, html=True), name="react")

# =============================
# Run
# =============================
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=7000, reload=True)