-- 单一互助群。入口只保存摘要，更换邀请码时旧凭证需重新验证。
CREATE TABLE IF NOT EXISTS community_invite (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  digest TEXT NOT NULL,
  generation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS community_members (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL CHECK (length(nickname) BETWEEN 1 AND 20),
  handle TEXT NOT NULL UNIQUE,
  device_tag TEXT NOT NULL UNIQUE,
  generation TEXT NOT NULL,
  expires INTEGER NOT NULL
);

-- 按小时重算摘要，只存限流计数，不保存原始 IP 和浏览器令牌。
CREATE TABLE IF NOT EXISTS community_limits (
  bucket TEXT PRIMARY KEY,
  uses INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS community_expiry ON community_limits(expires);

-- week 是越南当地周六，slot 0 到 5 依次为周六早到周日晚。
-- revision 用于处理不同窗口同时修改。结算保存点名快照，不从报名数推断出勤。
CREATE TABLE IF NOT EXISTS canteen_meals (
  week TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK (slot BETWEEN 0 AND 5),
  state TEXT NOT NULL CHECK (state IN ('open','closed','cancelled','settled')),
  revision TEXT NOT NULL,
  menu TEXT NOT NULL CHECK (json_valid(menu)),
  settlement TEXT CHECK (settlement IS NULL OR json_valid(settlement)),
  CHECK ((state = 'settled') = (settlement IS NOT NULL)),
  PRIMARY KEY (week, slot)
);

CREATE TABLE IF NOT EXISTS canteen_signups (
  week TEXT NOT NULL,
  slot INTEGER NOT NULL,
  member TEXT NOT NULL REFERENCES community_members(id),
  revision TEXT NOT NULL,
  roles TEXT NOT NULL CHECK (json_valid(roles)),
  choices TEXT NOT NULL CHECK (json_valid(choices)),
  suggestion TEXT NOT NULL CHECK (length(suggestion) <= 50),
  note TEXT NOT NULL CHECK (length(note) <= 200),
  PRIMARY KEY (week, slot, member),
  FOREIGN KEY (week, slot) REFERENCES canteen_meals(week, slot)
);
