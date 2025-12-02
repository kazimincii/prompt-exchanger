"""
Vision AI Microservice - Main Application
FastAPI + GPU-accelerated inference with SAM and CLIP
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_client import Counter, Histogram, generate_latest
from contextlib import asynccontextmanager
import uvicorn
import logging
from typing import List, Optional
import time

from app.models.vision_model import VisionModelPipeline
from app.schemas.requests import AnalysisRequest, BatchAnalysisRequest
from app.schemas.responses import AnalysisResponse, HealthResponse
from app.core.config import settings
from app.core.redis_cache import RedisCache
from app.utils.logger import setup_logger

# Setup logging
logger = setup_logger(__name__)

# Prometheus metrics
REQUEST_COUNT = Counter('vision_api_requests_total', 'Total API requests', ['method', 'endpoint'])
REQUEST_LATENCY = Histogram('vision_api_request_duration_seconds', 'Request latency', ['endpoint'])
INFERENCE_COUNT = Counter('vision_inference_total', 'Total inferences')
INFERENCE_LATENCY = Histogram('vision_inference_duration_seconds', 'Inference latency')

# Global instances
vision_pipeline: Optional[VisionModelPipeline] = None
redis_cache: Optional[RedisCache] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    global vision_pipeline, redis_cache

    # Startup
    logger.info("Starting Vision AI Microservice...")

    # Initialize Redis cache
    redis_cache = RedisCache(
        host=settings.REDIS_HOST,
        port=settings.REDIS_PORT,
        db=settings.REDIS_DB,
    )
    await redis_cache.connect()
    logger.info("Redis cache connected")

    # Initialize vision models
    vision_pipeline = VisionModelPipeline(
        device=settings.DEVICE,
        cache_dir=settings.MODEL_CACHE_DIR,
    )
    await vision_pipeline.load_models()
    logger.info(f"Vision models loaded on device: {settings.DEVICE}")

    yield

    # Shutdown
    logger.info("Shutting down Vision AI Microservice...")
    if redis_cache:
        await redis_cache.disconnect()
    if vision_pipeline:
        await vision_pipeline.cleanup()


# Create FastAPI app
app = FastAPI(
    title="Vision AI Microservice",
    description="GPU-accelerated image analysis with SAM and CLIP",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        service="vision-ai",
        gpu_available=vision_pipeline.gpu_available if vision_pipeline else False,
        models_loaded=vision_pipeline.models_loaded if vision_pipeline else False,
    )


@app.get("/ready")
async def readiness_check():
    """Readiness check for Kubernetes"""
    if not vision_pipeline or not vision_pipeline.models_loaded:
        raise HTTPException(status_code=503, detail="Models not loaded")

    if not redis_cache or not redis_cache.is_connected():
        raise HTTPException(status_code=503, detail="Redis not connected")

    return {"status": "ready"}


@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint"""
    return generate_latest()


@app.post("/api/image/analyze", response_model=AnalysisResponse)
async def analyze_image(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """
    Analyze a single image using SAM + CLIP pipeline

    Returns:
        - Object segmentation masks
        - Bounding boxes
        - Semantic tags
        - Color palette
        - Generated description
    """
    start_time = time.time()
    REQUEST_COUNT.labels(method='POST', endpoint='/api/image/analyze').inc()

    try:
        # Read image file
        image_bytes = await file.read()

        # Check cache
        cache_key = f"analysis:{hash(image_bytes)}"
        cached_result = await redis_cache.get(cache_key)

        if cached_result:
            logger.info("Returning cached analysis result")
            return JSONResponse(content=cached_result)

        # Run inference
        INFERENCE_COUNT.inc()
        inference_start = time.time()

        result = await vision_pipeline.analyze_image(image_bytes)

        inference_time = time.time() - inference_start
        INFERENCE_LATENCY.observe(inference_time)

        # Cache result
        background_tasks.add_task(
            redis_cache.set,
            cache_key,
            result.dict(),
            ttl=settings.CACHE_TTL,
        )

        # Log metrics
        total_time = time.time() - start_time
        REQUEST_LATENCY.labels(endpoint='/api/image/analyze').observe(total_time)

        logger.info(f"Image analyzed in {total_time:.2f}s (inference: {inference_time:.2f}s)")

        return result

    except Exception as e:
        logger.error(f"Error analyzing image: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/api/image/analyze/batch")
async def analyze_batch(
    files: List[UploadFile] = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
):
    """
    Analyze multiple images in batch

    Processes up to settings.MAX_BATCH_SIZE images in parallel
    """
    start_time = time.time()
    REQUEST_COUNT.labels(method='POST', endpoint='/api/image/analyze/batch').inc()

    if len(files) > settings.MAX_BATCH_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"Batch size exceeds maximum of {settings.MAX_BATCH_SIZE}",
        )

    try:
        # Read all images
        images_bytes = [await f.read() for f in files]

        # Run batch inference
        INFERENCE_COUNT.inc()
        inference_start = time.time()

        results = await vision_pipeline.analyze_batch(images_bytes)

        inference_time = time.time() - inference_start
        INFERENCE_LATENCY.observe(inference_time)

        # Log metrics
        total_time = time.time() - start_time
        REQUEST_LATENCY.labels(endpoint='/api/image/analyze/batch').observe(total_time)

        logger.info(
            f"Batch of {len(files)} images analyzed in {total_time:.2f}s "
            f"(inference: {inference_time:.2f}s, avg: {inference_time/len(files):.2f}s/image)"
        )

        return {"results": results, "count": len(results)}

    except Exception as e:
        logger.error(f"Error in batch analysis: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch analysis failed: {str(e)}")


@app.post("/api/image/describe")
async def describe_image(file: UploadFile = File(...)):
    """Generate text description for an image using CLIP"""
    try:
        image_bytes = await file.read()
        description = await vision_pipeline.generate_description(image_bytes)

        return {"description": description}

    except Exception as e:
        logger.error(f"Error describing image: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Description failed: {str(e)}")


@app.post("/api/image/tags")
async def extract_tags(file: UploadFile = File(...)):
    """Extract semantic tags from an image using CLIP"""
    try:
        image_bytes = await file.read()
        tags = await vision_pipeline.extract_tags(image_bytes)

        return {"tags": tags}

    except Exception as e:
        logger.error(f"Error extracting tags: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Tag extraction failed: {str(e)}")


@app.post("/api/image/compare")
async def compare_images(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...),
):
    """Compare two images using CLIP embeddings"""
    try:
        image1_bytes = await file1.read()
        image2_bytes = await file2.read()

        similarity = await vision_pipeline.compare_images(image1_bytes, image2_bytes)

        return {
            "similarity": similarity,
            "similar": similarity > 0.7,
        }

    except Exception as e:
        logger.error(f"Error comparing images: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level="info",
    )
