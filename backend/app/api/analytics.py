from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.base import get_db
from app.services.analytics_service import AnalyticsService
from app.schemas.analytics import DashboardAnalytics
from app.middleware.auth_middleware import get_current_user
from app.models.user import User

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardAnalytics)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get dashboard analytics including stats, charts, and insights."""
    service = AnalyticsService(db)
    return service.get_dashboard()
