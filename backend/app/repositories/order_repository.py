from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, extract
from typing import Optional, List, Tuple
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product


class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, order_id: int) -> Optional[Order]:
        return (
            self.db.query(Order)
            .options(
                joinedload(Order.customer),
                joinedload(Order.items).joinedload(OrderItem.product),
            )
            .filter(Order.id == order_id)
            .first()
        )

    def get_all(
        self,
        skip: int = 0,
        limit: int = 20,
        customer_id: Optional[int] = None,
        status: Optional[OrderStatus] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc",
    ) -> Tuple[List[Order], int]:
        query = self.db.query(Order).options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )

        if customer_id:
            query = query.filter(Order.customer_id == customer_id)

        if status:
            query = query.filter(Order.order_status == status)

        total = query.count()

        sort_col = getattr(Order, sort_by, Order.created_at)
        if sort_order == "desc":
            query = query.order_by(sort_col.desc())
        else:
            query = query.order_by(sort_col.asc())

        items = query.offset(skip).limit(limit).all()
        return items, total

    def create(self, customer_id: int, notes: Optional[str] = None) -> Order:
        db_order = Order(customer_id=customer_id, notes=notes)
        self.db.add(db_order)
        self.db.flush()  # Get ID without committing
        return db_order

    def add_item(
        self, order_id: int, product_id: int, quantity: int, price: float
    ) -> OrderItem:
        item = OrderItem(
            order_id=order_id,
            product_id=product_id,
            quantity=quantity,
            price_at_purchase=price,
        )
        self.db.add(item)
        return item

    def update_total(self, order: Order, total: float) -> None:
        order.total_amount = total
        self.db.flush()

    def update_status(self, order: Order, status: OrderStatus) -> Order:
        order.order_status = status
        self.db.commit()
        self.db.refresh(order)
        return order

    def update(self, order: Order, update_data: dict) -> Order:
        for key, value in update_data.items():
            setattr(order, key, value)
        self.db.commit()
        self.db.refresh(order)
        return order

    def count(self) -> int:
        return self.db.query(func.count(Order.id)).scalar()

    def count_by_status(self, status: OrderStatus) -> int:
        return (
            self.db.query(func.count(Order.id))
            .filter(Order.order_status == status)
            .scalar()
        )

    def get_monthly_revenue(self, months: int = 12) -> List[dict]:
        result = (
            self.db.query(
                extract("year", Order.created_at).label("year"),
                extract("month", Order.created_at).label("month"),
                func.sum(Order.total_amount).label("revenue"),
                func.count(Order.id).label("orders"),
            )
            .group_by("year", "month")
            .order_by("year", "month")
            .limit(months)
            .all()
        )
        return [
            {
                "year": int(r.year),
                "month": int(r.month),
                "revenue": float(r.revenue or 0),
                "orders": int(r.orders or 0),
            }
            for r in result
        ]

    def get_total_revenue(self) -> float:
        result = self.db.query(func.sum(Order.total_amount)).scalar()
        return float(result or 0)

    def get_revenue_this_month(self) -> float:
        from datetime import datetime
        now = datetime.utcnow()
        result = (
            self.db.query(func.sum(Order.total_amount))
            .filter(
                extract("year", Order.created_at) == now.year,
                extract("month", Order.created_at) == now.month,
            )
            .scalar()
        )
        return float(result or 0)

    def get_orders_this_month(self) -> int:
        from datetime import datetime
        now = datetime.utcnow()
        return (
            self.db.query(func.count(Order.id))
            .filter(
                extract("year", Order.created_at) == now.year,
                extract("month", Order.created_at) == now.month,
            )
            .scalar()
            or 0
        )
