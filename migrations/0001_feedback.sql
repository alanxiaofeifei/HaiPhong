-- 留言表不保存限流标识。只读任务按未处理的留言分页。
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('suggestion', 'correction', 'new', 'praise')),
  content TEXT NOT NULL CHECK (length(content) BETWEEN 1 AND 500),
  nickname TEXT CHECK (length(nickname) <= 40),
  place_id TEXT CHECK (kind = 'correction' OR place_id IS NULL),
  created_at INTEGER NOT NULL,
  handled_at INTEGER
);

CREATE INDEX IF NOT EXISTS feedback_pending ON feedback(id) WHERE handled_at IS NULL;

-- 每日重新计算两个摘要。凭据不关联留言 ID，跨日清理时不动留言。
CREATE TABLE IF NOT EXISTS feedback_receipts (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  attempt TEXT NOT NULL,
  PRIMARY KEY (day, visitor, fingerprint)
) WITHOUT ROWID;
