-- 与食堂共用群成员。约练只记录越南本地日期、起止时间和取消状态。
CREATE TABLE IF NOT EXISTS gym_sessions (
  id TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  starts TEXT NOT NULL,
  ends TEXT NOT NULL,
  cancelled INTEGER NOT NULL DEFAULT 0 CHECK (cancelled IN (0, 1)),
  CHECK (starts < ends)
);
CREATE INDEX IF NOT EXISTS gym_by_time ON gym_sessions(day, starts);

CREATE TABLE IF NOT EXISTS gym_signups (
  session TEXT NOT NULL REFERENCES gym_sessions(id) ON DELETE CASCADE,
  member TEXT NOT NULL REFERENCES community_members(id),
  revision TEXT NOT NULL,
  PRIMARY KEY (session, member)
);
