# Cairo's Analytics

A business analytics platform for Cairo's Kitchen, integrating with Square POS to provide sales insights, team management, and financial reporting.

## Tech Stack

**Backend:**
- Python 3.13
- FastAPI
- SQLAlchemy ORM
- SQLite (development) / PostgreSQL (production)
- Square SDK for POS integration

**Frontend:**
- Next.js 16 with App Router
- React 19
- Tailwind CSS 4
- TypeScript

## Project Structure

```
cairos/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/          # API endpoints
│   │   │   │   ├── payments.py  # Payment queries
│   │   │   │   ├── invoices.py  # Invoice queries
│   │   │   │   └── team.py      # Team member management
│   │   │   └── dependencies.py  # Shared dependencies (DateFilter, get_db)
│   │   ├── db/
│   │   │   ├── scripts/
│   │   │   │   └── sync_square.py  # Sync Square data to local DB
│   │   │   ├── base.py          # SQLAlchemy Base class
│   │   │   ├── main.py          # Database initialization
│   │   │   └── session.py       # Database session management
│   │   ├── models/              # SQLAlchemy models
│   │   │   ├── payment.py
│   │   │   ├── invoice.py
│   │   │   └── member.py
│   │   ├── schemas/
│   │   │   └── types.py         # Pydantic validation schemas
│   │   ├── services/
│   │   │   └── main.py          # Square API client
│   │   ├── utils/
│   │   │   └── Time.py          # Timezone conversion utilities
│   │   └── main.py              # FastAPI application entry point
│   ├── scripts/
│   │   └── debug_payments.py    # Debug script for data comparison
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx     # Main dashboard with sales overview
│   │   │   │   ├── layout.tsx   # Dashboard layout with sidebar
│   │   │   │   └── team/
│   │   │   │       └── page.tsx # Team management page
│   │   │   ├── login/
│   │   │   │   └── page.tsx     # Login page
│   │   │   └── layout.tsx       # Root layout
│   │   ├── components/
│   │   │   └── Sidebar.tsx      # Collapsible navigation sidebar
│   │   └── lib/
│   │       └── api.ts           # API client functions
│   ├── package.json
│   └── tailwind.config.ts
│
└── TO-DO.md                     # Development roadmap
```

## Current Features

### Dashboard
- **Date Filtering**: Quick presets (Yesterday, This Week, Last 7 Days) and custom date range
- **Sales Summary**: Gross sales, net sales, credit card tips
- **Cash Tips Input**: Manual entry for cash tip tracking
- **Order Count**: Total transactions for the period

### Team Management
- View all active team members
- Inline editing for contact info and wages
- Real-time updates to database

### Data Sync
- Automated sync from Square POS to local database
- Payments, invoices, and team member data
- Timezone-aware queries (EST business hours → UTC storage)

## Setup

### Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp ../.env.example ../.env
# Edit .env with your Square API credentials

# Initialize database
python -m app.db.main

# Sync data from Square
python -m app.db.scripts.sync_square

# Run the server
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend runs on `http://localhost:3000` and the backend API on `http://localhost:8000`.

## Environment Variables

Create a `.env` file in the root directory:

```env
SQUARE_ACCESS_TOKEN=your_square_access_token
SQUARE_LOCATION_ID=your_location_id
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/payments` | List payments with optional date filter |
| GET | `/payments/summary` | Aggregated payment totals |
| GET | `/invoices` | List invoices |
| GET | `/team` | List team members |
| GET | `/team/{id}` | Get team member by ID |
| PUT | `/team/{id}` | Update team member |

## Future Development

### Phase 1: Orders Integration
- [ ] Fetch orders from Square API (includes item-level data)
- [ ] Order and OrderItem database models
- [ ] `/orders/summary` endpoint with gross sales, discounts, tax breakdown
- [ ] Update dashboard to use order data

### Phase 2: Inventory & Recipes
- [ ] Ingredients table with costs
- [ ] Recipe management (link menu items to ingredients)
- [ ] Cost of goods sold (COGS) calculation
- [ ] Profit margin analysis per item

### Phase 3: Analytics & ML
- [ ] Daily/weekly/monthly summary views
- [ ] Top selling items analysis
- [ ] Sales forecasting
- [ ] Demand prediction per menu item

### Phase 4: DevOps
- [ ] Alembic database migrations
- [ ] pytest test suite
- [ ] Docker containerization
- [ ] CI/CD with GitHub Actions
- [ ] Production deployment (Railway/Render + Vercel)

## License

Private - Cairo's Kitchen Internal Use
