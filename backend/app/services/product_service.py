from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Optional
from app.repositories.product_repository import ProductRepository
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
)
import math


class ProductService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ProductRepository(db)

    def get_all(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
        category: Optional[str] = None,
        low_stock_only: bool = False,
        sort_by: str = "created_at",
        sort_order: str = "desc",
    ) -> ProductListResponse:
        skip = (page - 1) * page_size
        items, total = self.repo.get_all(
            skip=skip,
            limit=page_size,
            search=search,
            category=category,
            low_stock_only=low_stock_only,
            sort_by=sort_by,
            sort_order=sort_order,
        )
        total_pages = math.ceil(total / page_size) if total > 0 else 1

        return ProductListResponse(
            items=[ProductResponse.from_orm_with_low_stock(p) for p in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_by_id(self, product_id: int) -> ProductResponse:
        product = self.repo.get_by_id(product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {product_id} not found",
            )
        return ProductResponse.from_orm_with_low_stock(product)

    def create(self, product_data: ProductCreate) -> ProductResponse:
        # Check SKU uniqueness
        existing = self.repo.get_by_sku(product_data.sku)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product with SKU '{product_data.sku}' already exists",
            )

        product = self.repo.create(product_data)
        return ProductResponse.from_orm_with_low_stock(product)

    def update(self, product_id: int, update_data: ProductUpdate) -> ProductResponse:
        product = self.repo.get_by_id(product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {product_id} not found",
            )

        update_dict = update_data.model_dump(exclude_unset=True)
        updated = self.repo.update(product, update_dict)
        return ProductResponse.from_orm_with_low_stock(updated)

    def delete(self, product_id: int) -> dict:
        product = self.repo.get_by_id(product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {product_id} not found",
            )
        self.repo.delete(product)
        return {"message": "Product deleted successfully"}

    def get_categories(self):
        return self.repo.get_categories()

    def get_low_stock(self):
        products = self.repo.get_low_stock()
        return [ProductResponse.from_orm_with_low_stock(p) for p in products]
