from fastapi import APIRouter, HTTPException
from datetime import datetime
import structlog
import sys
import os

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.config import Config

logger = structlog.get_logger()

router = APIRouter()

@router.get("/health")
async def health_check():
    """
    Health check endpoint to verify service is running
    """
    try:
        return {
            "status": "healthy",
            "service": Config.SERVICE_NAME,
            "version": Config.SERVICE_VERSION,
            "timestamp": datetime.now().isoformat(),
            "port": Config.PORT
        }
    except Exception as e:
        logger.error("Health check failed", error=str(e))
        raise HTTPException(status_code=500, detail="Service unhealthy")

@router.get("/status")
async def service_status():
    """
    Detailed service status for monitoring
    """
    return {
        "service": Config.SERVICE_NAME,
        "version": Config.SERVICE_VERSION,
        "status": "operational",
        "config": {
            "mern_api_url": Config.MERN_API_BASE_URL,
            "max_workload": Config.MAX_WORKLOAD_PER_MEMBER,
            "scoring_weights": {
                "skill": Config.SKILL_WEIGHT,
                "workload": Config.WORKLOAD_WEIGHT,
                "experience": Config.EXPERIENCE_WEIGHT,
                "priority": Config.PRIORITY_WEIGHT
            }
        }
    }
