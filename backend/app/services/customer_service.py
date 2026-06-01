from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Optional
from app.repositories.customer_repository import CustomerRepository
from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
    CustomerListResponse,
)
import math


class CustomerService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = CustomerRepository(db)

    def _enrich_customer(self, customer) -> CustomerResponse:
        stats = self.repo.get_order_stats(customer.id)
        response = CustomerResponse.model_validate(customer)
        response.total_orders = stats["total_orders"]
        response.total_spent = stats["total_spent"]
        return response

    def get_all(
        self,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc",
    ) -> CustomerListResponse:
        skip = (page - 1) * page_size
        items, total = self.repo.get_all(
            skip=skip,
            limit=page_size,
            search=search,
            sort_by=sort_by,
            sort_order=sort_order,
        )
        total_pages = math.ceil(total / page_size) if total > 0 else 1

        return CustomerListResponse(
            items=[self._enrich_customer(c) for c in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_by_id(self, customer_id: int) -> CustomerResponse:
        customer = self.repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with id {customer_id} not found",
            )
        return self._enrich_customer(customer)

    def create(self, customer_data: CustomerCreate) -> CustomerResponse:
        existing = self.repo.get_by_email(customer_data.email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Customer with email '{customer_data.email}' already exists",
            )

        customer = self.repo.create(customer_data)
        return self._enrich_customer(customer)

    def update(self, customer_id: int, update_data: CustomerUpdate) -> CustomerResponse:
        customer = self.repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with id {customer_id} not found",
            )

        update_dict = update_data.model_dump(exclude_unset=True)

        # Check email uniqueness if being updated
        if "email" in update_dict:
            existing = self.repo.get_by_email(update_dict["email"])
            if existing and existing.id != customer_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Email '{update_dict['email']}' is already in use",
                )

        updated = self.repo.update(customer, update_dict)
        return self._enrich_customer(updated)

    def delete(self, customer_id: int) -> dict:
        customer = self.repo.get_by_id(customer_id)
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with id {customer_id} not found",
            )
        self.repo.delete(customer)
        return {"message": "Customer deleted successfully"}
