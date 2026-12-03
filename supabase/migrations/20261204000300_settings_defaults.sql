-- Default business settings (CIRCLES_SPEC.md §1 "Money rules", §6 metric targets).
-- Code must read these from public.settings; never hard-code prices, costs or thresholds.
-- Money in paise. Percentages as whole numbers. Admins can edit these in the Settings screen (M2+).

insert into public.settings (key, value) values
  ('event.ticket_paise', '9900'),
  ('event.deposit_paise', '50000'),
  ('season.price_paise', '{"student": {"min": 99900, "max": 149900}, "professional": {"min": 249900}}'),
  ('circle.size', '6'),
  ('circle.backfill_reserve', '1'),          -- hold a 7th member for backfill
  ('circle.backfill_last_week', '2'),        -- backfill only in weeks 1-2
  ('circle.merge_below_active', '4'),        -- fewer than 4 active members -> merge
  ('deposit.forfeit_after_week', '2'),       -- no-show keeps no deposit after week 2
  ('payments.fee_bps', '250'),               -- ~2.5% payment fees, in basis points
  ('host_cost.student', '{"per_session_paise": 25000, "sessions": 8, "bonus_paise": 50000}'),
  ('host_cost.professional', '{"per_session_paise": 80000, "sessions": 8, "bonus_paise": 80000}'),
  ('circle.cards_cost_paise', '30000'),      -- INR 300 cards per circle (v_margin)
  ('funnel.decision_bands_pct', '{"strong": 30, "continue": 15, "stop_below": 10}'),
  ('targets.mutual_friendship_pct', '{"minimum": 35, "strong": 50}'),
  ('targets.attendance_pct', '{"minimum": 65, "strong": 75}'),
  ('targets.meet_without_host_day90_pct', '{"minimum": 30, "strong": 40}'),
  ('targets.circles_alive_day90_ratio', '{"minimum": 0.5, "strong": 0.6667}'),
  ('surveys.token_expiry_days', '14'),
  ('privacy.min_cell_size', '5'),
  ('privacy.retention_months', '24')
on conflict (key) do nothing;
