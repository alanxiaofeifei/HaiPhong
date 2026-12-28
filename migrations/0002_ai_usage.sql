-- 每个范围独立计数，不保存问题、回答、原始 IP、设备编号或设备与 IP 的对应关系。
CREATE TABLE IF NOT EXISTS ai_usage (
  day TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('device', 'ip', 'site')),
  tag TEXT NOT NULL,
  used INTEGER NOT NULL CHECK (used BETWEEN 1 AND 300),
  PRIMARY KEY (day, scope, tag)
) WITHOUT ROWID;

-- 默认采用 300 次上限。运维时可单独暂停付费问答，不改密钥、历史用量或其他功能。
CREATE TABLE IF NOT EXISTS ai_site_limit (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  daily_cap INTEGER NOT NULL CHECK (daily_cap BETWEEN 0 AND 300)
);
