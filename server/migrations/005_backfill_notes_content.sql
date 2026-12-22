-- 003 used IS NOT NULL on a brand new column, so it copied nothing.
UPDATE notes SET content = body WHERE content IS NULL;