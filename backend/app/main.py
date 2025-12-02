from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from decouple import config
from .db.mongodb import connect_to_mongo, close_mongo_connection
from .routers import auth, courses, enrollments

# Create FastAPI app
app = FastAPI(
    title="EDU-PULSE API",
    description="Online Education Platform API",
    version="1.0.0"
)

# CORS configuration - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()

# Include routers
app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(enrollments.router)

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Welcome to EDU-PULSE API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "active"
    }

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy"}
