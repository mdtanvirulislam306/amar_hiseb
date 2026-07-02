-- PFMS schema v1 (SQLite)

-- Shared timestamp defaults
-- NOTE: Use TEXT with ISO-8601 UTC strings for portability (easy SQLite -> Postgres).

CREATE TABLE IF NOT EXISTS accounts (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  name TEXT NOT NULL,
  kind TEXT NOT NULL, -- cash|wallet|bank|credit_card|mobile|savings
  opening_balance_minor INTEGER NOT NULL DEFAULT 0,
  current_balance_minor INTEGER NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL,
  color TEXT,
  icon TEXT,
  status TEXT NOT NULL DEFAULT 'active' -- active|archived
);

CREATE INDEX IF NOT EXISTS idx_accounts_status ON accounts(status);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  parent_id INTEGER,
  name TEXT NOT NULL,
  kind TEXT NOT NULL, -- income|expense|transfer(optional)
  color TEXT,
  icon TEXT,

  FOREIGN KEY(parent_id) REFERENCES categories(id)
);

CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_kind ON categories(kind);

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  name TEXT NOT NULL,
  color TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_tags_name ON tags(name) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS payment_methods (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  name TEXT NOT NULL,
  icon TEXT,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_methods_name ON payment_methods(name) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  kind TEXT NOT NULL CHECK (kind IN ('income','expense','transfer')),
  date_time TEXT NOT NULL,
  amount_minor INTEGER NOT NULL,
  currency_code TEXT NOT NULL,

  account_id INTEGER NOT NULL,
  account_to_id INTEGER, -- for transfer
  category_id INTEGER,
  payment_method_id INTEGER,

  reference_no TEXT,
  location TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'posted', -- posted|pending|void
  is_recurring INTEGER NOT NULL DEFAULT 0,

  FOREIGN KEY(account_id) REFERENCES accounts(id),
  FOREIGN KEY(account_to_id) REFERENCES accounts(id),
  FOREIGN KEY(category_id) REFERENCES categories(id),
  FOREIGN KEY(payment_method_id) REFERENCES payment_methods(id)
);

CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date_time DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_account_date ON transactions(account_id, date_time DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_category_date ON transactions(category_id, date_time DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_kind ON transactions(kind);

CREATE TABLE IF NOT EXISTS transaction_tags (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  transaction_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,

  FOREIGN KEY(transaction_id) REFERENCES transactions(id),
  FOREIGN KEY(tag_id) REFERENCES tags(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_transaction_tags ON transaction_tags(transaction_id, tag_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_transaction_tags_tag ON transaction_tags(tag_id);

CREATE TABLE IF NOT EXISTS budgets (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  name TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('weekly','monthly')),
  amount_minor INTEGER NOT NULL,
  currency_code TEXT NOT NULL,
  category_id INTEGER,
  starts_on TEXT,
  status TEXT NOT NULL DEFAULT 'active',

  FOREIGN KEY(category_id) REFERENCES categories(id)
);

CREATE INDEX IF NOT EXISTS idx_budgets_status ON budgets(status);
CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(category_id);

CREATE TABLE IF NOT EXISTS goals (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  name TEXT NOT NULL,
  target_amount_minor INTEGER NOT NULL,
  current_amount_minor INTEGER NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL,
  deadline TEXT,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status);

CREATE TABLE IF NOT EXISTS goal_contributions (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  goal_id INTEGER NOT NULL,
  date_time TEXT NOT NULL,
  amount_minor INTEGER NOT NULL,
  currency_code TEXT NOT NULL,
  notes TEXT,

  FOREIGN KEY(goal_id) REFERENCES goals(id)
);

CREATE INDEX IF NOT EXISTS idx_goal_contrib_goal_date ON goal_contributions(goal_id, date_time DESC);

CREATE TABLE IF NOT EXISTS attachments (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  transaction_id INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  mime_type TEXT,
  size_bytes INTEGER,

  FOREIGN KEY(transaction_id) REFERENCES transactions(id)
);

CREATE INDEX IF NOT EXISTS idx_attachments_tx ON attachments(transaction_id);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  due_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read, due_at);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  key TEXT NOT NULL,
  value TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_settings_key ON settings(key) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS currencies (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  code TEXT NOT NULL,
  symbol TEXT,
  name TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_currencies_code ON currencies(code) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS backups (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  file_path TEXT NOT NULL,
  size_bytes INTEGER,
  status TEXT NOT NULL DEFAULT 'ok'
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY,
  uuid TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deleted_at TEXT,

  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_uuid TEXT,
  payload_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- Seed minimal defaults (idempotent)
INSERT INTO currencies(uuid, code, symbol, name)
SELECT lower(hex(randomblob(16))), 'BDT', '৳', 'Bangladeshi Taka'
WHERE NOT EXISTS (SELECT 1 FROM currencies WHERE code = 'BDT' AND deleted_at IS NULL);

INSERT INTO accounts(uuid, name, kind, opening_balance_minor, current_balance_minor, currency_code, color, icon, status)
SELECT lower(hex(randomblob(16))), 'Wallet', 'wallet', 0, 0, 'BDT', '#111827', 'wallet', 'active'
WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE deleted_at IS NULL);

