# Cairo's Analytics - Backend TO-DO

## Orders Feature Implementation

### 1. Pydantic Schemas (`app/schemas/types.py`)

**Goal:** Define data validation schemas for Orders and OrderItems

- [ ] Create `OrderItem` schema with these fields:
  - `id` (str)
  - `order_id` (str)
  - `name` (str)
  - `variation_name` (Optional[str])
  - `quantity` (int)
  - `base_price` (int) - unit price in cents
  - `gross_sales` (int) - quantity * base_price in cents
  - `total_discount` (int) - discount on this item in cents

- [ ] Create `Order` schema with these fields:
  - `id` (str)
  - `created_at` (datetime)
  - `state` (str) - COMPLETED, CANCELED, etc.
  - `location_id` (str)
  - `gross_sales` (int) - total item prices before discounts
  - `total_discount` (int) - total discounts applied
  - `total_tax` (int) - tax amount
  - `total_tip` (int) - tip amount
  - `net_total` (int) - final amount collected
  - `items` (Optional[List[OrderItem]]) - for returning with items

- [ ] Create `OrderSummary` schema for dashboard aggregates:
  - `order_count`, `gross_sales`, `total_discounts`, `net_sales`, `total_tax`, `total_tips`, `total_collected`

---

### 2. SQLAlchemy Models (`app/models/`)

**Goal:** Create database tables for orders and order_items with a relationship between them

- [ ] Create `app/models/order.py`
  - Define the Order model with same fields as Pydantic schema
  - Add a `relationship()` to OrderItem (one-to-many: one order has many items)
  - Look up: SQLAlchemy `relationship()` and `back_populates`

- [ ] Create `app/models/order_item.py`
  - Define the OrderItem model
  - Add a `ForeignKey` column pointing to orders.id
  - Add the reverse `relationship()` back to Order
  - Look up: SQLAlchemy `ForeignKey`

- [ ] Update `app/models/__init__.py` to export new models

- [ ] Update `app/db/main.py` to import new models (so tables get created)

**Concepts to learn:**
- SQLAlchemy relationships (one-to-many)
- Foreign keys
- `back_populates` for bidirectional relationships

---

### 3. SquareClient - Fetch Orders (`app/services/main.py`)

**Goal:** Add a method to fetch orders from Square API

- [ ] Add `get_orders(begin_time, end_time)` method

**Approach:**
1. Use `self.client.orders.search()` - this is different from payments.list()
2. The search method takes a `body` parameter with filters
3. You need to filter by:
   - `location_ids` - your restaurant's location
   - `date_time_filter.created_at` - start_at and end_at in UTC
   - `state_filter.states` - ["COMPLETED"] to only get completed orders
4. Handle pagination if there are many orders (check for cursor in response)

**Mapping Square response to your schema:**
- Order totals are in `order.net_amounts`:
  - `gross_sales_money.amount` → your gross_sales
  - `discount_money.amount` → your total_discount
  - `tax_money.amount` → your total_tax
  - `tip_money.amount` → your total_tip
  - `total_money.amount` → your net_total

- Line items are in `order.line_items[]`:
  - `uid` → your id
  - `name`, `variation_name`, `quantity`
  - `base_price_money.amount`, `gross_sales_money.amount`, `total_discount_money.amount`

**Hint:** Print out one raw order response first to see the structure before mapping.

---

### 4. Sync Script Update (`app/db/scripts/sync_square.py`)

**Goal:** Add orders syncing to your existing sync script

- [ ] Import the new Order and OrderItem models
- [ ] Add `fetch_orders()` method that calls your SquareClient.get_orders()
- [ ] Sync orders to database

**Challenge to think about:**
- Orders have items (nested data)
- When syncing, should you:
  - A) Delete all order_items for an order before re-inserting?
  - B) Use merge() and let SQLAlchemy handle it?
  - C) Something else?
- What happens if an order exists but items changed?

- [ ] Update `sync_all()` to include orders

---

### 5. API Routes (`app/api/routes/orders.py`)

**Goal:** Create REST endpoints to query orders from your database

- [ ] Create new file `app/api/routes/orders.py`

- [ ] `GET /orders` - List orders
  - Accept DateFilter dependency (same pattern as payments)
  - Query Order table with date filtering
  - Return list of orders

- [ ] `GET /orders/{order_id}` - Get single order
  - Query by ID
  - Return 404 if not found
  - Include the items in the response (think about how relationships work)

- [ ] `GET /orders/summary` - Aggregated totals
  - Use SQLAlchemy `func.sum()` and `func.count()`
  - Apply DateFilter
  - Calculate net_sales = gross_sales - discounts
  - Return OrderSummary schema

- [ ] Register router in `app/main.py`

**Concepts to learn:**
- SQLAlchemy aggregate functions (func.sum, func.count)
- Returning related objects (order with its items)

---

### 6. Testing & Verification

- [ ] Recreate database: `python -m app.db.main`
- [ ] Run sync: `python -m app.db.scripts.sync_square`
- [ ] Test endpoints manually or with the debug script

- [ ] Verify Jan 23 summary matches Square:
  - Gross Sales: $444.14
  - Discounts: $15.90
  - Net Sales: $428.24
  - Tips: $42.30
  - Total: $496.25

---

### 7. Frontend Dashboard Update
- [ ] (Claude will do this) Update dashboard to use `/orders/summary`

---

## Debugging Tips

- Print raw Square API responses to understand the data structure
- Use `sqlite3 cairos.db` to inspect your tables directly
- Check the existing debug script pattern in `scripts/debug_payments.py`
- If relationships aren't working, check your imports and back_populates names match

---

## Future Features (After Orders)

### Inventory & Recipes
- `ingredients` table - raw ingredients with costs
- `recipes` table - links menu items to ingredients
- `recipe_items` junction table
- `inventory_purchases` table - track purchases

### Analytics & ML
- `daily_summaries` materialized table for fast queries
- Item-level analytics (top sellers, trends)
- Sales forecasting model
- Demand prediction per item

### DevOps
- Alembic migrations setup
- pytest test suite
- Docker containerization
- CI/CD with GitHub Actions
