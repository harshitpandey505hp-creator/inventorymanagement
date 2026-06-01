from pydantic import BaseModel
from typing import List, Optional


class DashboardStats(BaseModel):
    total_products: int
    total_orders: int
    total_customers: int
    total_revenue: float
    low_stock_count: int
    pending_orders: int
    revenue_this_month: float
    orders_this_month: int


class MonthlyRevenue(BaseModel):
    month: str
    revenue: float
    orders: int


class CategoryStock(BaseModel):
    category: str
    total_stock: int
    product_count: int


class TopProduct(BaseModel):
    id: int
    name: str
    sku: str
    total_sold: int
    revenue: float


class LowStockProduct(BaseModel):
    id: int
    name: str
    sku: str
    category: str
    stock_quantity: int
    reorder_level: int


class DashboardAnalytics(BaseModel):
    stats: DashboardStats
    monthly_revenue: List[MonthlyRevenue]
    category_distribution: List[CategoryStock]
    top_products: List[TopProduct]
    low_stock_products: List[LowStockProduct]
    recent_orders_count: int
