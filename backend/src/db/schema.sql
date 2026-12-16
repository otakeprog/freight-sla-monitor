CREATE TABLE IF NOT EXISTS carriers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cnpj TEXT NOT NULL UNIQUE,
  service_type TEXT NOT NULL DEFAULT 'FRACIONADO',
  sla_target_pct NUMERIC(5, 2) NOT NULL DEFAULT 95.00,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quote_requests (
  id TEXT PRIMARY KEY,
  control_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  origin_location TEXT NOT NULL,
  destination_zip TEXT NOT NULL,
  destination_city TEXT,
  volumes_count INTEGER NOT NULL,
  estimated_weight NUMERIC(10, 3) NOT NULL,
  estimated_cubage_m3 NUMERIC(10, 4),
  cargo_value NUMERIC(12, 2) NOT NULL,
  is_special_round_trip BOOLEAN NOT NULL DEFAULT FALSE,
  special_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quote_proposals (
  id TEXT PRIMARY KEY,
  quote_request_id TEXT NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  carrier_id TEXT NOT NULL REFERENCES carriers(id),
  quoted_price NUMERIC(12, 2) NOT NULL,
  delivery_days INTEGER NOT NULL,
  modal TEXT NOT NULL DEFAULT 'RODOVIARIO',
  is_winner BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shipments (
  id TEXT PRIMARY KEY,
  tracking_code TEXT NOT NULL UNIQUE,
  invoice_number TEXT,
  quote_request_id TEXT REFERENCES quote_requests(id),
  quote_proposal_id TEXT REFERENCES quote_proposals(id),
  carrier_id TEXT NOT NULL REFERENCES carriers(id),
  destination_zip TEXT NOT NULL,
  actual_weight NUMERIC(10, 3) NOT NULL,
  actual_cubage_m3 NUMERIC(10, 4),
  quoted_price NUMERIC(12, 2) NOT NULL,
  shipped_at TIMESTAMPTZ NOT NULL,
  estimated_delivery_at TIMESTAMPTZ NOT NULL,
  delivered_at TIMESTAMPTZ,
  returned_at TIMESTAMPTZ,
  sla_status TEXT NOT NULL DEFAULT 'ON_TIME',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shipment_events (
  id TEXT PRIMARY KEY,
  shipment_id TEXT NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  event_code TEXT NOT NULL,
  description TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_exception BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS dacte_audits (
  id TEXT PRIMARY KEY,
  shipment_id TEXT NOT NULL UNIQUE REFERENCES shipments(id) ON DELETE CASCADE,
  dacte_number TEXT,
  quoted_price NUMERIC(12, 2) NOT NULL,
  billed_price NUMERIC(12, 2) NOT NULL,
  difference NUMERIC(12, 2) NOT NULL,
  divergence_type TEXT NOT NULL DEFAULT 'NONE',
  notes TEXT,
  approved_for_pay BOOLEAN NOT NULL DEFAULT FALSE,
  audited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
