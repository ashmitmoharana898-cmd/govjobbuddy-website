import os
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.database import engine, Base
from backend.routers import opportunities, recommendations, notifications

# Initialize tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GovJobBuddy API",
    description="Research-backed India Government Jobs & Exam Discovery Engine",
    version="1.0.0"
)

# Enable CORS for local dev and frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(opportunities.router)
app.include_router(recommendations.router)
app.include_router(notifications.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "GovJobBuddy API",
        "version": "1.0.0",
        "framework": "B.L.A.S.T. / A.N.T. Protocol"
    }

# Mount static frontend production build if available
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend", "dist")
index_html = os.path.join(frontend_dist, "index.html")

if os.path.exists(frontend_dist):
    # Mount assets folder for bundle chunks
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.api_route("/{full_path:path}", methods=["GET", "HEAD"])
    async def serve_spa(request: Request, full_path: str):
        if full_path.startswith("api"):
            return JSONResponse(status_code=404, content={"detail": "API endpoint not found"})
        target_path = os.path.join(frontend_dist, full_path)
        if full_path and os.path.isfile(target_path):
            return FileResponse(target_path)
        if os.path.exists(index_html):
            return FileResponse(index_html)
        return JSONResponse(status_code=404, content={"detail": "Frontend bundle not found"})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
