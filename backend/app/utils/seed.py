"""
Seed script to populate the database with sample data.
Run with: python -m app.utils.seed
"""
from sqlalchemy.orm import Session
from app.database.base import SessionLocal, engine
from app.models import User, Product, Customer, Order, OrderItem, OrderStatus, UserRole
from app.database.base import Base
from app.core.security import get_password_hash
from datetime import datetime, timedelta
import random


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        if db.query(User).count() > 0:
            print("Database already seeded. Skipping...")
            return

        print("Seeding database...")

        # Create users
        admin = User(
            name="Admin User",
            email="admin@inventory.com",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.admin,
            is_active=True,
        )
        staff = User(
            name="Staff User",
            email="staff@inventory.com",
            hashed_password=get_password_hash("staff123"),
            role=UserRole.staff,
            is_active=True,
        )
        db.add_all([admin, staff])
        db.commit()
        print("✓ Users created")

        # Create products
        products_data = [
            {"name": "MacBook Pro 14\"", "sku": "APPLE-MBP14", "category": "Electronics", "price": 1999.99, "stock_quantity": 25, "reorder_level": 5, "description": "Apple MacBook Pro with M3 chip"},
            {"name": "iPhone 15 Pro", "sku": "APPLE-IP15P", "category": "Electronics", "price": 999.99, "stock_quantity": 50, "reorder_level": 10, "description": "Latest iPhone with titanium design"},
            {"name": "Samsung 4K Monitor", "sku": "SAM-MON4K", "category": "Electronics", "price": 449.99, "stock_quantity": 8, "reorder_level": 10, "description": "27-inch 4K UHD monitor"},
            {"name": "Mechanical Keyboard", "sku": "MECH-KB01", "category": "Accessories", "price": 129.99, "stock_quantity": 35, "reorder_level": 15, "description": "RGB mechanical gaming keyboard"},
            {"name": "Wireless Mouse", "sku": "WIRE-MS01", "category": "Accessories", "price": 59.99, "stock_quantity": 60, "reorder_level": 20, "description": "Ergonomic wireless mouse"},
            {"name": "USB-C Hub", "sku": "USB-HUB7", "category": "Accessories", "price": 49.99, "stock_quantity": 3, "reorder_level": 10, "description": "7-in-1 USB-C hub"},
            {"name": "Office Chair", "sku": "FURN-CH01", "category": "Furniture", "price": 299.99, "stock_quantity": 12, "reorder_level": 5, "description": "Ergonomic office chair with lumbar support"},
            {"name": "Standing Desk", "sku": "FURN-SD01", "category": "Furniture", "price": 599.99, "stock_quantity": 7, "reorder_level": 3, "description": "Electric height-adjustable standing desk"},
            {"name": "Webcam HD", "sku": "CAM-HD01", "category": "Electronics", "price": 89.99, "stock_quantity": 4, "reorder_level": 8, "description": "1080p HD webcam with built-in mic"},
            {"name": "Noise Cancelling Headphones", "sku": "AUDIO-NC01", "category": "Electronics", "price": 349.99, "stock_quantity": 20, "reorder_level": 8, "description": "Premium ANC headphones"},
            {"name": "Laptop Stand", "sku": "STAND-LP01", "category": "Accessories", "price": 39.99, "stock_quantity": 45, "reorder_level": 15, "description": "Adjustable aluminum laptop stand"},
            {"name": "Desk Lamp LED", "sku": "LAMP-LED01", "category": "Furniture", "price": 34.99, "stock_quantity": 2, "reorder_level": 10, "description": "Smart LED desk lamp with USB charging"},
            {"name": "External SSD 1TB", "sku": "SSD-EXT1T", "category": "Storage", "price": 109.99, "stock_quantity": 30, "reorder_level": 10, "description": "Portable 1TB NVMe SSD"},
            {"name": "Wireless Charger", "sku": "CHRG-WL01", "category": "Accessories", "price": 29.99, "stock_quantity": 55, "reorder_level": 20, "description": "15W fast wireless charger"},
            {"name": "Cable Management Kit", "sku": "CABLE-KIT1", "category": "Accessories", "price": 19.99, "stock_quantity": 80, "reorder_level": 25, "description": "Complete cable management solution"},
        ]

        products = []
        for p_data in products_data:
            product = Product(**p_data)
            db.add(product)
            products.append(product)
        db.commit()
        print("✓ Products created")

        # Create customers
        customers_data = [
            {"name": "Alice Johnson", "email": "alice@example.com", "phone": "+1-555-0101", "address": "123 Main St", "city": "New York"},
            {"name": "Bob Smith", "email": "bob@example.com", "phone": "+1-555-0102", "address": "456 Oak Ave", "city": "Los Angeles"},
            {"name": "Carol White", "email": "carol@example.com", "phone": "+1-555-0103", "address": "789 Pine Rd", "city": "Chicago"},
            {"name": "David Brown", "email": "david@example.com", "phone": "+1-555-0104", "address": "321 Elm St", "city": "Houston"},
            {"name": "Emma Davis", "email": "emma@example.com", "phone": "+1-555-0105", "address": "654 Maple Dr", "city": "Phoenix"},
            {"name": "Frank Miller", "email": "frank@example.com", "phone": "+1-555-0106", "address": "987 Cedar Ln", "city": "Philadelphia"},
            {"name": "Grace Wilson", "email": "grace@example.com", "phone": "+1-555-0107", "address": "147 Birch Blvd", "city": "San Antonio"},
            {"name": "Henry Moore", "email": "henry@example.com", "phone": "+1-555-0108", "address": "258 Walnut Way", "city": "San Diego"},
        ]

        customers = []
        for c_data in customers_data:
            customer = Customer(**c_data)
            db.add(customer)
            customers.append(customer)
        db.commit()
        print("✓ Customers created")

        # Create orders
        statuses = [OrderStatus.pending, OrderStatus.processing, OrderStatus.shipped, OrderStatus.delivered]
        for i in range(20):
            customer = random.choice(customers)
            order_products = random.sample(products, random.randint(1, 3))
            order_status = random.choice(statuses)

            order = Order(
                customer_id=customer.id,
                order_status=order_status,
                total_amount=0,
                created_at=datetime.utcnow() - timedelta(days=random.randint(0, 90)),
            )
            db.add(order)
            db.flush()

            total = 0
            for product in order_products:
                qty = random.randint(1, 3)
                item = OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    quantity=qty,
                    price_at_purchase=product.price,
                )
                db.add(item)
                total += product.price * qty

            order.total_amount = total

        db.commit()
        print("✓ Orders created")
        print("\n✅ Database seeded successfully!")
        print("\nLogin credentials:")
        print("  Admin: admin@inventory.com / admin123")
        print("  Staff: staff@inventory.com / staff123")

    except Exception as e:
        db.rollback()
        print(f"❌ Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
