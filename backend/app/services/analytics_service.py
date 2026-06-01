from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from app.repositories.product_repository import ProductRepository
from app.repositories.customer_repository import CustomerRepository
from app.repositories.order_repository import OrderRepository
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.schemas.analytics import (
    DashboardAnalytics,
    DashboardStats,
    MonthlyRevenue,
    CategoryStock,
    TopProduct,
    LowStockProduct,
)
import calendar


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db
        self.product_repo = ProductRepository(db)
        self.customer_repo = CustomerRepository(db)
        self.order_repo = OrderRepository(db)

    def get_dashboard(self) -> DashboardAnalytics:
        # Basic stats
        total_products = self.product_repo.count()
        total_customers = self.customer_repo.count()
        total_orders = self.order_repo.count()
        total_revenue = self.order_repo.get_total_revenue()
        low_stock_count = len(self.product_repo.get_low_stock())
        pending_orders = self.order_repo.count_by_status(OrderStatus.pending)
        revenue_this_month = self.order_repo.get_revenue_this_month()
        orders_this_month = self.order_repo.get_orders_this_month()

        stats = DashboardStats(
            total_products=total_products,
            total_orders=total_orders,
            total_customers=total_customers,
            total_revenue=total_revenue,
            low_stock_count=low_stock_count,
            pending_orders=pending_orders,
            revenue_this_month=revenue_this_month,
            orders_this_month=orders_this_month,
        )

        # Monthly revenue (last 12 months)
        monthly_data = self.order_repo.get_monthly_revenue(12)
        monthly_revenue = []
        for row in monthly_data:
            month_name = calendar.month_abbr[row["month"]]
            monthly_revenue.append(
                MonthlyRevenue(
                    month=f"{month_name} {row['year']}",
                    revenue=row["revenue"],
                    orders=row["orders"],
                )
            )

        # Category stock distribution
        category_data = (
            self.db.query(
                Product.category,
                func.sum(Product.stock_quantity).label("total_stock"),
                func.count(Product.id).label("product_count"),
            )
            .group_by(Product.category)
            .all()
        )
        category_distribution = [
            CategoryStock(
                category=row.category,
                total_stock=int(row.total_stock or 0),
                product_count=int(row.product_count or 0),
            )
            for row in category_data
        ]

        # Top products by revenue
        top_products_data = (
            self.db.query(
                Product.id,
                Product.name,
                Product.sku,
                func.sum(OrderItem.quantity).label("total_sold"),
                func.sum(OrderItem.quantity * OrderItem.price_at_purchase).label("revenue"),
            )
            .join(OrderItem, OrderItem.product_id == Product.id)
            .group_by(Product.id, Product.name, Product.sku)
            .order_by(func.sum(OrderItem.quantity * OrderItem.price_at_purchase).desc())
            .limit(5)
            .all()
        )
        top_products = [
            TopProduct(
                id=row.id,
                name=row.name,
                sku=row.sku,
                total_sold=int(row.total_sold or 0),
                revenue=float(row.revenue or 0),
            )
            for row in top_products_data
        ]

        # Low stock products
        low_stock_items = self.product_repo.get_low_stock()
        low_stock_products = [
            LowStockProduct(
                id=p.id,
                name=p.name,
                sku=p.sku,
                category=p.category,
                stock_quantity=p.stock_quantity,
                reorder_level=p.reorder_level,
            )
            for p in low_stock_items[:10]
        ]

        return DashboardAnalytics(
            stats=stats,
            monthly_revenue=monthly_revenue,
            category_distribution=category_distribution,
            top_products=top_products,
            low_stock_products=low_stock_products,
            recent_orders_count=orders_this_month,
        )
