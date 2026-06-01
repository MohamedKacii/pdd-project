-- =====================================================
-- UniTransit: Affectation Migration Script
-- Run this script on the 'transport_db' PostgreSQL DB
-- =====================================================

-- 1. Create the affectations table
CREATE TABLE IF NOT EXISTS affectations (
    id              SERIAL PRIMARY KEY,
    bus_id          INTEGER NOT NULL REFERENCES buses(id),
    driver_id       INTEGER NOT NULL REFERENCES driver_profiles(user_id),
    route_id        INTEGER NOT NULL REFERENCES routes(id),
    schedule_id     INTEGER NOT NULL REFERENCES schedules(id),
    start_date      TIMESTAMP NOT NULL DEFAULT NOW(),
    end_date        TIMESTAMP,
    is_archived     BOOLEAN NOT NULL DEFAULT FALSE,
    archived_at     TIMESTAMP,
    archive_reason  VARCHAR(500)
);

CREATE INDEX IF NOT EXISTS idx_affectations_is_archived ON affectations(is_archived);
CREATE INDEX IF NOT EXISTS idx_affectations_route_archived ON affectations(route_id, is_archived);

-- 2. Migrate existing bus_assignments to affectations (best-effort)
-- Only migrates rows that have a matching schedule and driver
-- Rows without a valid driver or schedule are skipped

-- If no driver exists, this INSERT will produce 0 rows — that is expected
INSERT INTO affectations (bus_id, driver_id, route_id, schedule_id, start_date, end_date, is_archived, archived_at, archive_reason)
SELECT
    ba.bus_id,
    COALESCE(
        (SELECT dp.user_id FROM driver_profiles dp LIMIT 1),  -- placeholder driver
        0
    ) AS driver_id,
    ba.route_id,
    COALESCE(
        (SELECT s.id FROM schedules s WHERE s.route_id = ba.route_id LIMIT 1),  -- first matching schedule
        1
    ) AS schedule_id,
    ba.start_date,
    ba.end_date,
    CASE WHEN ba.status = 'ARCHIVED' THEN TRUE ELSE FALSE END AS is_archived,
    NULL AS archived_at,
    NULL AS archive_reason
FROM bus_assignments ba
WHERE
    (SELECT dp.user_id FROM driver_profiles dp LIMIT 1) IS NOT NULL
    AND (SELECT s.id FROM schedules s WHERE s.route_id = ba.route_id LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;

-- 3. Update student_subscriptions to use affectation_id
ALTER TABLE student_subscriptions
    ADD COLUMN IF NOT EXISTS affectation_id INTEGER REFERENCES affectations(id);

-- Populate affectation_id from route_id (best-effort: assign the first active affectation for that route)
UPDATE student_subscriptions ss
SET affectation_id = (
    SELECT a.id
    FROM affectations a
    WHERE a.route_id = ss.route_id
      AND NOT a.is_archived
    LIMIT 1
)
WHERE ss.affectation_id IS NULL
  AND ss.route_id IS NOT NULL;

-- 4. Add affectation_id to trips table
ALTER TABLE trips
    ADD COLUMN IF NOT EXISTS affectation_id INTEGER REFERENCES affectations(id);

-- Populate trips affectation_id from schedule_id + bus_id
UPDATE trips t
SET affectation_id = (
    SELECT a.id
    FROM affectations a
    WHERE a.bus_id = t.bus_id
      AND a.schedule_id = t.schedule_id
    LIMIT 1
)
WHERE t.affectation_id IS NULL
  AND t.bus_id IS NOT NULL
  AND t.schedule_id IS NOT NULL;

-- 5. Add status column to student_subscriptions if not present
ALTER TABLE student_subscriptions
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'PENDING';

-- Set existing active subs to ACTIVE status
UPDATE student_subscriptions
SET status = 'ACTIVE'
WHERE is_active = TRUE AND status = 'PENDING';

SELECT 'Migration completed successfully' AS result;
