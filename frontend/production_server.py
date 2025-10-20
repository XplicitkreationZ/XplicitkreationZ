from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

app = FastAPI()

# Serve static files
app.mount("/static", StaticFiles(directory="/app/frontend/build/static"), name="static")

# Serve other assets
@app.api_route("/manifest.json", methods=["GET", "HEAD"])
async def manifest():
    return FileResponse("/app/frontend/build/manifest.json")

@app.api_route("/service-worker.js", methods=["GET", "HEAD"])
async def service_worker():
    return FileResponse("/app/frontend/build/service-worker.js")

@app.api_route("/icon-{size}.png", methods=["GET", "HEAD"])
async def icons(size: str):
    return FileResponse(f"/app/frontend/build/icon-{size}.png")

@app.api_route("/favicon.ico", methods=["GET", "HEAD"])
async def favicon():
    return FileResponse("/app/frontend/build/favicon.ico", media_type="image/x-icon")

# Serve index.html for all other routes (SPA)
@app.api_route("/{full_path:path}", methods=["GET", "HEAD"])
async def serve_spa(full_path: str):
    return FileResponse("/app/frontend/build/index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)
