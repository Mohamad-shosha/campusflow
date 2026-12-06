-- ============================================================================
-- Migration V22: real start time for peer tutoring sessions (P8-06)
-- ----------------------------------------------------------------------------
-- schedule_text was free text ("Sunday - 04:30 PM"), so a session never expired, could not be
-- sorted by date and stayed bookable after it had taken place. starts_at is the session's real
-- start instant. It is nullable so existing rows stay valid; for those the API keeps showing
-- schedule_text. schedule_text remains as the human label.
-- ============================================================================

ALTER TABLE tutoring_session
    ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_tutoring_session_starts_at
    ON tutoring_session (university_id, starts_at);
