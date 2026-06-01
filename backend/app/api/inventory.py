from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.base import get_db
from app.services.product_service import ProductService
from app.schemas.product import ProductResponse
from app.middleware.auth_middleware import get_current_user
from app.models.user import User
from typing import List

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("", response_model=List[ProductResponse])
def get_inventory(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get full inventory with stock levels and low-stock indicators."""
    service = ProductService(db)
    result = service.get_all(page=1, page_size=1000)
    return result.items
