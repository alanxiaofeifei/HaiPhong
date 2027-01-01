-- 同一周六与餐次只占一个位置。替换时原图内容和公开网址一起失效。
CREATE TABLE IF NOT EXISTS canteen_photos (
  week TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK (slot BETWEEN 0 AND 5),
  version TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('ai', 'licensed', 'real')),
  credit TEXT NOT NULL CHECK (length(credit) <= 160),
  pixels BLOB NOT NULL CHECK (typeof(pixels) = 'blob' AND length(pixels) BETWEEN 1 AND 300000),
  PRIMARY KEY (week, slot),
  FOREIGN KEY (week, slot) REFERENCES canteen_meals(week, slot)
);

-- 评价属于这顿饭。换图不影响点赞或建议。
CREATE TABLE IF NOT EXISTS canteen_reviews (
  week TEXT NOT NULL,
  slot INTEGER NOT NULL,
  member TEXT NOT NULL REFERENCES community_members(id),
  revision TEXT NOT NULL,
  liked INTEGER NOT NULL CHECK (liked IN (0, 1)),
  note TEXT NOT NULL CHECK (length(note) <= 300),
  PRIMARY KEY (week, slot, member),
  FOREIGN KEY (week, slot) REFERENCES canteen_meals(week, slot)
);
