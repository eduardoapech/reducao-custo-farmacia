-- Schema PostgreSQL

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  username VARCHAR(80) UNIQUE NOT NULL,
  password_hash VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medicines (
  id UUID PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  supplier_name VARCHAR(200) NOT NULL,
  purchase_price NUMERIC(12,2) NOT NULL,
  sale_price NUMERIC(12,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  expiry_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY,
  medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(12,2) NOT NULL,
  total_cost NUMERIC(12,2) NOT NULL,
  purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  document_key TEXT,
  document_url TEXT
);

CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY,
  medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(12,2) NOT NULL,
  total_revenue NUMERIC(12,2) NOT NULL,
  sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  document_key TEXT,
  document_url TEXT
);

CREATE INDEX IF NOT EXISTS idx_medicines_expiry ON medicines(expiry_date);
CREATE INDEX IF NOT EXISTS idx_purchases_medicine ON purchases(medicine_id);
CREATE INDEX IF NOT EXISTS idx_sales_medicine ON sales(medicine_id);
