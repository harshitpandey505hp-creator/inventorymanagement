from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Optional
from app.repositories.order_repository import OrderRepository
from app.repositories.product_repository import ProductRepository
from app.repositories.customer_repository import CustomerRepository
from app.schemas.order import (
    OrderCreate,
    OrderUpdate,
    OrderResponse,
    OrderListResponse,
    OrderItemResponse,
)
from app.models.order import OrderStatus
import math


class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.order_repo = OrderRepository(db)
        self.product_repo = ProductRepository(db)
        self.customer_repo = CustomerRepository(db)

    def _build_response(self, order) -> OrderResponse:
        items = []
        for item in order.items:
            items.append(
                OrderItemResponse(
                    id=item.id,
                    product_id=item.product_id,
                    quantity=item.quantity,
                    price_at_purchase=item.price_at_purchase,
                    product_name=item.product.name if item.product else None,
                    product_sku=item.product.sku if item.product else None,
                )
            )
        return OrderResponse(
            id=order.id,
            customer_id=order.customer_id,
            total_amount=order.total_amount,
            order_status=order.order_status,
            notes=order.notes,
            created_at=order.created_at,
            updated_at=order.updated_at,
            customer=order.customer,
            items=items,
        )

    def get_all(
        self,
        page: int = 1,
        page_size: int = 20,
        customer_id: Optional[int] = None,
        status: Optional[OrderStatus] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc",
    ) -> OrderListResponse:
        skip = (page - 1) * page_size
        items, total = self.order_repo.get_all(
            skip=skip,
            limit=page_size,
            customer_id=customer_id,
            status=status,
            sort_by=sort_by,
            sort_order=sort_order,
        )
        total_pages = math.ceil(total / page_size) if total > 0 else 1

        return OrderListResponse(
            items=[self._build_response(o) for o in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_by_id(self, order_id: int) -> OrderResponse:
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Order with id {order_id} not found",
            )
        return self._build_response(order)

    def create(self, order_data: OrderCreate) -> OrderResponse:
        # Validate customer exists
        customer = self.customer_repo.get_by_id(order_data.customer_id)
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with id {order_data.customer_id} not found",
            )

        # Validate all products and stock availability
        product_map = {}
        for item in order_data.items:
            product = self.product_repo.get_by_id(item.product_id)
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Product with id {item.product_id} not found",
                )
            if product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for '{product.name}'. Available: {product.stock_quantity}, Requested: {item.quantity}",
                )
            product_map[item.product_id] = product

        try:
            # Create order
            order = self.order_repo.create(
                customer_id=order_data.customer_id,
                notes=order_data.notes,
            )

            # Add items and reduce stock
            total_amount = 0.0
            for item in order_data.items:
                product = product_map[item.product_id]
                self.order_repo.add_item(
                    order_id=order.id,
                    product_id=item.product_id,
                    quantity=item.quantity,
                    price=product.price,
                )
                total_amount += product.price * item.quantity

                # Reduce stock
                new_stock = product.stock_quantity - item.quantity
                self.product_repo.update(product, {"stock_quantity": new_stock})

            # Update total
            self.order_repo.update_total(order, total_amount)
            self.db.commit()

            # Reload with relationships
            created_order = self.order_repo.get_by_id(order.id)
            return self._build_response(created_order)

        except HTTPException:
            self.db.rollback()
            raise
        except Exception as e:
            self.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to create order: {str(e)}",
            )

    def update(self, order_id: int, update_data: OrderUpdate) -> OrderResponse:
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Order with id {order_id} not found",
            )

        update_dict = update_data.model_dump(exclude_unset=True)
        updated = self.order_repo.update(order, update_dict)
        return self._build_response(updated)
