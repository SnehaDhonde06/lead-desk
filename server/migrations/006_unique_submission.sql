-- Keep old duplicate rows, but let only the first one keep the submission id.
UPDATE leads SET submission_id = NULL
WHERE submission_id IS NOT NULL
  AND id NOT IN (SELECT MIN(id) FROM leads WHERE submission_id IS NOT NULL GROUP BY submission_id);

CREATE UNIQUE INDEX idx_leads_submission_id ON leads (submission_id);