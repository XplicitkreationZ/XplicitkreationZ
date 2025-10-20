from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

app = FastAPI()

# Serve static files
app.mount("/static", StaticFiles(directory="/app/frontend/build/static"), name="static")

# Serve other assets
@app.get("/manifest.json")
async def manifest():
    return FileResponse("/app/frontend/build/manifest.json")

@app.get("/service-worker.js")
async def service_worker():
    return FileResponse("/app/frontend/build/service-worker.js")

@app.get("/icon-{size}.png")
async def icons(size: str):
    return FileResponse(f"/app/frontend/build/icon-{size}.png")

@app.get("/favicon.ico")
async def favicon():
    return FileResponse("/app/frontend/build/favicon.ico", media_type="image/x-icon")

# Serve index.html for all other routes (SPA)
@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    return FileResponse("/app/frontend/build/index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)
