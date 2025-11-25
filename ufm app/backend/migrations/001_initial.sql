-- UFM Optimized Migrations (Postgres)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Posting queue
CREATE TABLE IF NOT EXISTS ufm_posting_queue (
  posting_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type varchar(50),
  payload jsonb,
  status varchar(20) DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_posting_status ON ufm_posting_queue(status);

-- Production tables
CREATE TABLE IF NOT EXISTS production_order (
  prod_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prod_number varchar(100) UNIQUE,
  qty_plan numeric,
  qty_done numeric DEFAULT 0,
  due_date date,
  priority integer DEFAULT 5,
  status varchar(30) DEFAULT 'planned',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS production_operation (
  op_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prod_id uuid REFERENCES production_order(prod_id) ON DELETE CASCADE,
  op_seq integer,
  op_code varchar(100),
  description text,
  required_resource_type varchar(100),
  est_time_minutes integer,
  actual_start timestamptz,
  actual_end timestamptz,
  qty_planned numeric,
  qty_done numeric DEFAULT 0,
  status varchar(30) DEFAULT 'ready'
);
CREATE INDEX IF NOT EXISTS idx_prod_op_status ON production_operation(status);

-- Resources
CREATE TABLE IF NOT EXISTS resource (
  resource_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(100),
  type varchar(50),
  subtype varchar(100),
  status varchar(30) DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scheduler_run (
  run_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_time timestamptz DEFAULT now(),
  params jsonb,
  result_summary jsonb
);
