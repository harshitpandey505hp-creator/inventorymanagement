# StockFlow — Inventory & Order Management System

A production-quality, full-stack Inventory & Order Management System built with FastAPI, React, and PostgreSQL. Designed to look and feel like a real SaaS dashboard product.

---

## Features

### Core
- **JWT Authentication** — Register, login, logout with role-based access (Admin / Staff)
- **Product Management** — Full CRUD with SKU uniqueness, category filtering, image URLs
- **Customer Management** — Customer profiles with order history and spend tracking
- **Order Management** — Multi-item orders with automatic stock reduction and transaction rollback
- **Inventory Tracking** — Real-time stock levels, low-stock alerts, reorder indicators
- **Analytics Dashboard** — Revenue charts, order trends, category distribution, top products

### UI/UX
- Dark / Light mode toggle
- Responsive sidebar navigation
- Skeleton loaders on all data fetches
- Toast notifications for all actions
- Confirmation dialogs for destructive actions
- Sortable, paginated tables
- Search and filter on all list views
- Framer Motion animations throughout
- Empty states with call-to-action
- Downloadable order invoices

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLAlchemy ORM, Alembic, Pydantic v2 |
| Database | PostgreSQL 16 |
| Auth | JWT (python-jose), bcrypt (passlib) |
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui components |
| Charts | Recharts |
| Animations | Framer Motion |
| Forms | React Hook Form + Zod |
| HTTP | Axios |
| Container | Docker, Docker Compose |

---

## Project Structure

```
stockflow/
├── backend/
│   ├── app/
│   │   ├── api/            # Route handlers
│   │   ├── core/           # Config, security
│   │   ├── database/       # DB session, base
│   │   ├── middleware/      # Auth middleware
│   │   ├── models/         # SQLAlchemy models
│   │   ├── repositories/   # Data access layer
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Seed data
│   │   └── main.py
│   ├── alembic/            # DB migrations
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # Auth, Theme contexts
│   │   ├── hooks/          # Custom hooks (useToast)
│   │   ├── layouts/        # Dashboard layout
│   │   ├── lib/            # Utilities
│   │   ├── pages/          # Page components
│   │   ├── routes/         # Protected routes
│   │   ├── services/       # API service layer
│   │   └── types/          # TypeScript types
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# 1. Clone and enter the project
git clone <repo-url>
cd stockflow

# 2. Copy environment file
cp .env.example .env

# 3. Start all services
docker compose up --build

# 4. Seed the database (in a new terminal)
docker exec stockflow_backend python -m app.utils.seed
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Option 2: Local Development

**Backend:**
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your local PostgreSQL credentials

# Run migrations
alembic upgrade head

# Seed database
python -m app.utils.seed

# Start server
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Start dev server
npm run dev
```

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@inventory.com | admin123 |
| Staff | staff@inventory.com | staff123 |

**Admin** has full access including delete operations.  
**Staff** can view, create, and update products, orders, and customers.

---

## API Reference

Base URL: `http://localhost:8000/api/v1`

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/auth/me` | Get current user |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List products (paginated, filterable) |
| POST | `/products` | Create product |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product (Admin) |
| GET | `/products/categories` | List all categories |
| GET | `/products/low-stock` | Get low stock items |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | List customers (paginated) |
| POST | `/customers` | Create customer |
| GET | `/customers/{id}` | Get customer by ID |
| PUT | `/customers/{id}` | Update customer |
| DELETE | `/customers/{id}` | Delete customer (Admin) |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders` | List orders (paginated, filterable) |
| POST | `/orders` | Create order (validates stock) |
| GET | `/orders/{id}` | Get order by ID |
| PUT | `/orders/{id}` | Update order status |

### Analytics & Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Full dashboard analytics |
| GET | `/inventory` | Full inventory list |

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repository
3. Set the root directory to `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `DATABASE_URL` — your PostgreSQL connection string
   - `JWT_SECRET` — a long random secret
   - `DEBUG` — `false`

### Frontend → Vercel

1. Import your repository on [vercel.com](https://vercel.com)
2. Set the root directory to `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variable:
   - `VITE_API_URL` — your Render backend URL + `/api/v1`

### Database → Render PostgreSQL

1. Create a **PostgreSQL** database on Render
2. Copy the **External Database URL** to your backend's `DATABASE_URL`
3. Run migrations: `alembic upgrade head`
4. Seed data: `python -m app.utils.seed`

---

## Business Logic

- **SKU uniqueness** enforced at DB and service layer
- **Email uniqueness** for both users and customers
- **Stock validation** before order creation — insufficient stock returns 400
- **Automatic stock reduction** on order creation
- **Transaction rollback** if any item fails during order creation
- **Price snapshot** — `price_at_purchase` captures price at order time
- **Role-based access** — delete operations restricted to Admin role

---

## Screenshots

> Add screenshots here after running the application

- Dashboard with analytics charts
- Products grid with low-stock badges
- Orders table with status management
- Inventory view with alert indicators
- Dark mode

---

## Architecture

```
Client (React SPA)
    │
    ▼ HTTPS / REST
FastAPI Application
    │
    ├── API Layer (routes)
    ├── Service Layer (business logic)
    ├── Repository Layer (data access)
    └── SQLAlchemy ORM
            │
            ▼
    PostgreSQL Database
```
