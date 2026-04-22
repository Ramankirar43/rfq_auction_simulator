CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY,name VARCHAR(100) NOT NULL,email VARCHAR(120) UNIQUE NOT NULL,password VARCHAR(100) NOT NULL,role VARCHAR(20) NOT NULL,created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS rfqs (id SERIAL PRIMARY KEY,rfq_name VARCHAR(200) NOT NULL,reference_id VARCHAR(100) NOT NULL,buyer_id INT NOT NULL REFERENCES users(id),start_time TIMESTAMPTZ NOT NULL,close_time TIMESTAMPTZ NOT NULL,forced_close_time TIMESTAMPTZ NOT NULL,pickup_service_date DATE,source_address TEXT,destination_address TEXT,trigger_window_minutes INT NOT NULL,extension_duration_minutes INT NOT NULL,trigger_type VARCHAR(1) NOT NULL,trigger_types VARCHAR(20) NOT NULL DEFAULT 'A',status VARCHAR(20) NOT NULL DEFAULT 'UPCOMING',created_at TIMESTAMPTZ DEFAULT NOW());
ALTER TABLE rfqs ADD COLUMN IF NOT EXISTS trigger_types VARCHAR(20) NOT NULL DEFAULT 'A';
ALTER TABLE rfqs ADD COLUMN IF NOT EXISTS source_address TEXT;
ALTER TABLE rfqs ADD COLUMN IF NOT EXISTS destination_address TEXT;
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rfqs' AND column_name = 'start_time' AND data_type = 'timestamp without time zone'
  ) THEN
    ALTER TABLE rfqs ALTER COLUMN start_time TYPE TIMESTAMPTZ USING start_time AT TIME ZONE 'UTC';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rfqs' AND column_name = 'close_time' AND data_type = 'timestamp without time zone'
  ) THEN
    ALTER TABLE rfqs ALTER COLUMN close_time TYPE TIMESTAMPTZ USING close_time AT TIME ZONE 'UTC';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rfqs' AND column_name = 'forced_close_time' AND data_type = 'timestamp without time zone'
  ) THEN
    ALTER TABLE rfqs ALTER COLUMN forced_close_time TYPE TIMESTAMPTZ USING forced_close_time AT TIME ZONE 'UTC';
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS bids (id SERIAL PRIMARY KEY,rfq_id INT NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,supplier_id INT NOT NULL REFERENCES users(id),carrier_name VARCHAR(150) NOT NULL,bid_amount NUMERIC(12,2) NOT NULL,freight_charges NUMERIC(12,2) NOT NULL,origin_charges NUMERIC(12,2) NOT NULL,destination_charges NUMERIC(12,2) NOT NULL,transit_time VARCHAR(100) NOT NULL,validity VARCHAR(100) NOT NULL,created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS auction_logs (id SERIAL PRIMARY KEY,rfq_id INT NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,event_type VARCHAR(60) NOT NULL,message TEXT NOT NULL,created_at TIMESTAMPTZ DEFAULT NOW());
