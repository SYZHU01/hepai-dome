-- 和·拍同期社区 MVP database schema
-- Target database: PostgreSQL 14+
-- Notes:
-- 1. C-end user-level data is separated from B-end aggregate/admin data.
-- 2. HR/admin views should query anonymized aggregates, not personal chat/emotion details.
-- 3. UUID primary keys avoid leaking row counts and simplify distributed integrations.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =========================
-- 1. Organization & Users
-- =========================

CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  level SMALLINT NOT NULL DEFAULT 1,
  path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_departments_parent_id ON departments(parent_id);

CREATE TABLE cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  entry_date DATE NOT NULL,
  quarter VARCHAR(20),
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cohorts_entry_date ON cohorts(entry_date);
CREATE INDEX idx_cohorts_department_id ON cohorts(department_id);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dingtalk_user_id VARCHAR(128) UNIQUE NOT NULL,
  name VARCHAR(80) NOT NULL,
  avatar_url TEXT,
  mobile_hash VARCHAR(128),
  email_hash VARCHAR(128),
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  cohort_id UUID REFERENCES cohorts(id) ON DELETE SET NULL,
  entry_date DATE NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'employee',
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  has_completed_onboarding BOOLEAN NOT NULL DEFAULT false,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_users_role CHECK (role IN ('employee', 'mentor', 'hr_admin', 'super_admin')),
  CONSTRAINT chk_users_status CHECK (status IN ('active', 'inactive', 'left'))
);

CREATE INDEX idx_users_department_id ON users(department_id);
CREATE INDEX idx_users_cohort_id ON users(cohort_id);
CREATE INDEX idx_users_entry_date ON users(entry_date);

CREATE TABLE user_privacy_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  only_recommend_peers BOOLEAN NOT NULL DEFAULT true,
  anonymize_department BOOLEAN NOT NULL DEFAULT true,
  allow_group_invite BOOLEAN NOT NULL DEFAULT true,
  confirm_before_scene_merge BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================
-- 2. Tags & User Interests
-- Many-to-many: users <-> interest_tags
-- =========================

CREATE TABLE interest_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label VARCHAR(60) UNIQUE NOT NULL,
  emoji VARCHAR(16),
  category VARCHAR(60),
  is_system BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_interest_tags (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES interest_tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, tag_id)
);

CREATE INDEX idx_user_interest_tags_tag_id ON user_interest_tags(tag_id);

-- =========================
-- 2.1 Peer Card Sample Database
-- The MVP uses this layer to keep peer recommendation samples normalized:
-- one highlighted peer can have many tags, and one target user can receive many peer cards.
-- =========================

CREATE TABLE peer_recommendation_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_user_key VARCHAR(80) UNIQUE NOT NULL,
  nickname VARCHAR(80) NOT NULL,
  avatar_text VARCHAR(12) NOT NULL,
  department_name_snapshot VARCHAR(120) NOT NULL,
  job_category VARCHAR(60) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_peer_recommendation_profiles_job_category ON peer_recommendation_profiles(job_category);
CREATE INDEX idx_peer_recommendation_profiles_department ON peer_recommendation_profiles(department_name_snapshot);

CREATE TABLE peer_recommendation_profile_tags (
  profile_id UUID NOT NULL REFERENCES peer_recommendation_profiles(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES interest_tags(id) ON DELETE CASCADE,
  display_order SMALLINT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, tag_id),
  CONSTRAINT chk_peer_recommendation_profile_tags_order CHECK (display_order > 0)
);

CREATE INDEX idx_peer_recommendation_profile_tags_tag_id ON peer_recommendation_profile_tags(tag_id);

-- =========================
-- 3. Card Templates & Daily Cards
-- One-to-many: card_templates -> cards
-- One-to-many: users -> cards
-- =========================

CREATE TABLE card_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(30) NOT NULL,
  badge VARCHAR(60) NOT NULL,
  content_template TEXT NOT NULL,
  target_group VARCHAR(120),
  onboarding_trigger_day SMALLINT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_card_templates_type CHECK (type IN ('peer', 'scene', 'info', 'care'))
);

CREATE INDEX idx_card_templates_type ON card_templates(type);
CREATE INDEX idx_card_templates_active ON card_templates(is_active);

CREATE TABLE cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_id UUID REFERENCES card_templates(id) ON DELETE SET NULL,
  type VARCHAR(30) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  badge VARCHAR(60) NOT NULL,
  content TEXT NOT NULL,
  primary_button_text VARCHAR(40),
  secondary_button_text VARCHAR(40),
  prefilled_message TEXT,
  action_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  shown_at TIMESTAMPTZ,
  acted_at TIMESTAMPTZ,
  dismissed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_cards_type CHECK (type IN ('peer', 'scene', 'info', 'care')),
  CONSTRAINT chk_cards_status CHECK (status IN ('pending', 'shown', 'acted', 'dismissed', 'expired'))
);

CREATE INDEX idx_cards_user_status ON cards(user_id, status);
CREATE INDEX idx_cards_user_created_at ON cards(user_id, created_at DESC);
CREATE INDEX idx_cards_template_id ON cards(template_id);

CREATE TABLE peer_card_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  target_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sample_target_user_key VARCHAR(80),
  highlighted_profile_id UUID NOT NULL REFERENCES peer_recommendation_profiles(id) ON DELETE CASCADE,
  template_id UUID REFERENCES card_templates(id) ON DELETE SET NULL,
  source_card_key VARCHAR(80) UNIQUE NOT NULL,
  total_peers INT NOT NULL,
  push_day SMALLINT NOT NULL,
  render_text TEXT NOT NULL,
  source_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_peer_card_recommendations_total CHECK (total_peers > 0),
  CONSTRAINT chk_peer_card_recommendations_push_day CHECK (push_day > 0)
);

CREATE INDEX idx_peer_card_recommendations_target_user_id ON peer_card_recommendations(target_user_id);
CREATE INDEX idx_peer_card_recommendations_sample_target ON peer_card_recommendations(sample_target_user_key);
CREATE INDEX idx_peer_card_recommendations_profile_id ON peer_card_recommendations(highlighted_profile_id);
CREATE INDEX idx_peer_card_recommendations_card_id ON peer_card_recommendations(card_id);

-- =========================
-- 3.1 Daily Card Push Engine
-- The daily card layer keeps source templates, delivery records, and behavior-driven weights.
-- Initial ratio: info 40% / peer 35% / scene 25%.
-- =========================

CREATE TABLE daily_card_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_key VARCHAR(80) UNIQUE NOT NULL,
  card_type VARCHAR(30) NOT NULL,
  badge VARCHAR(60) NOT NULL,
  content TEXT NOT NULL,
  primary_button_text VARCHAR(40) NOT NULL,
  secondary_button_text VARCHAR(40) NOT NULL DEFAULT '先不了',
  prefilled_message TEXT,
  action_toast TEXT,
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  peer_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  scene_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  info_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_daily_card_templates_type CHECK (card_type IN ('info', 'peer', 'scene'))
);

CREATE INDEX idx_daily_card_templates_type_active ON daily_card_templates(card_type, is_active);

CREATE TABLE daily_card_weekly_policies (
  weekday SMALLINT PRIMARY KEY,
  weekday_label VARCHAR(20) NOT NULL,
  card_type VARCHAR(30),
  policy_name VARCHAR(80) NOT NULL,
  is_silent BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_daily_card_weekly_policies_weekday CHECK (weekday BETWEEN 0 AND 6),
  CONSTRAINT chk_daily_card_weekly_policies_type CHECK (card_type IN ('info', 'peer', 'scene') OR card_type IS NULL),
  CONSTRAINT chk_daily_card_weekly_policies_silent CHECK (
    (is_silent = true AND card_type IS NULL) OR (is_silent = false AND card_type IS NOT NULL)
  )
);

COMMENT ON TABLE daily_card_weekly_policies IS '每日一卡相对周周期：以用户入职第 1 天作为周一，按 7 天循环，不直接使用真实日历周。';

CREATE TABLE daily_card_user_behavior (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  consecutive_peer_skips INT NOT NULL DEFAULT 0,
  consecutive_scene_actions INT NOT NULL DEFAULT 0,
  consecutive_ignored_days INT NOT NULL DEFAULT 0,
  no_interaction_days INT NOT NULL DEFAULT 0,
  frequency_preference VARCHAR(30) NOT NULL DEFAULT 'daily',
  paused_until DATE,
  last_action_at TIMESTAMPTZ,
  last_weight_recomputed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_daily_card_frequency CHECK (frequency_preference IN ('daily', 'twice-weekly', 'pause-7-days'))
);

CREATE TABLE daily_card_weight_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  info_weight NUMERIC(5,2) NOT NULL DEFAULT 40.00,
  peer_weight NUMERIC(5,2) NOT NULL DEFAULT 35.00,
  scene_weight NUMERIC(5,2) NOT NULL DEFAULT 25.00,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_daily_card_weight_snapshot UNIQUE (user_id, snapshot_date)
);

CREATE INDEX idx_daily_card_weight_snapshots_user_date ON daily_card_weight_snapshots(user_id, snapshot_date DESC);

CREATE TABLE emotion_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
  emotion_code VARCHAR(30) NOT NULL,
  emotion_label VARCHAR(40) NOT NULL,
  visibility VARCHAR(30) NOT NULL DEFAULT 'self',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_emotion_checkins_user_date UNIQUE (user_id, checkin_date),
  CONSTRAINT chk_emotion_checkins_code CHECK (emotion_code IN ('green', 'yellow', 'orange', 'blue', 'gray')),
  CONSTRAINT chk_emotion_checkins_visibility CHECK (visibility = 'self')
);

CREATE INDEX idx_emotion_checkins_user_date ON emotion_checkins(user_id, checkin_date DESC);

CREATE TABLE daily_card_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_id UUID REFERENCES daily_card_templates(id) ON DELETE SET NULL,
  card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  delivered_on DATE NOT NULL DEFAULT CURRENT_DATE,
  onboarding_day SMALLINT NOT NULL,
  selected_weight JSONB NOT NULL DEFAULT '{}'::jsonb,
  push_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'shown',
  shown_at TIMESTAMPTZ,
  acted_at TIMESTAMPTZ,
  dismissed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_daily_card_deliveries_status CHECK (status IN ('pending', 'shown', 'acted', 'dismissed', 'suppressed', 'expired')),
  CONSTRAINT chk_daily_card_deliveries_onboarding_day CHECK (onboarding_day > 0)
);

CREATE UNIQUE INDEX uq_daily_card_deliveries_user_day ON daily_card_deliveries(user_id, delivered_on);
CREATE INDEX idx_daily_card_deliveries_template ON daily_card_deliveries(template_id);

-- =========================
-- 4. Peer Connections
-- Many-to-many/self relation: users <-> users
-- =========================

CREATE TABLE user_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'requested',
  greeting_message TEXT,
  dingtalk_conversation_id VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_user_connections_status CHECK (status IN ('requested', 'accepted', 'rejected', 'cancelled')),
  CONSTRAINT chk_user_connections_not_self CHECK (requester_id <> receiver_id),
  CONSTRAINT uq_user_connections_pair UNIQUE (requester_id, receiver_id)
);

CREATE INDEX idx_user_connections_receiver_status ON user_connections(receiver_id, status);

-- =========================
-- 5. Appointments / Scenes
-- One-to-many: users -> appointment_scenes as creator
-- Many-to-many: users <-> appointment_scenes through appointment_participants
-- =========================

CREATE TABLE dining_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_key VARCHAR(80) UNIQUE NOT NULL,
  scene_location VARCHAR(200) UNIQUE NOT NULL,
  area_name VARCHAR(100) NOT NULL,
  venue_name VARCHAR(120) NOT NULL,
  full_name VARCHAR(220) NOT NULL,
  floor_label VARCHAR(80) NOT NULL,
  zone_name VARCHAR(80) NOT NULL,
  walking_minutes SMALLINT NOT NULL,
  crowd_hint TEXT,
  navigation_tip TEXT,
  map_x NUMERIC(5,2) NOT NULL,
  map_y NUMERIC(5,2) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_dining_locations_walking_minutes CHECK (walking_minutes > 0),
  CONSTRAINT chk_dining_locations_map_x CHECK (map_x >= 0 AND map_x <= 100),
  CONSTRAINT chk_dining_locations_map_y CHECK (map_y >= 0 AND map_y <= 100)
);

CREATE INDEX idx_dining_locations_active ON dining_locations(is_active);
CREATE INDEX idx_dining_locations_area ON dining_locations(area_name);

CREATE TABLE dining_location_route_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES dining_locations(id) ON DELETE CASCADE,
  step_order SMALLINT NOT NULL,
  instruction TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_dining_location_route_step UNIQUE (location_id, step_order),
  CONSTRAINT chk_dining_location_route_steps_order CHECK (step_order > 0)
);

CREATE INDEX idx_dining_location_route_steps_location ON dining_location_route_steps(location_id, step_order);

CREATE TABLE appointment_scenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(120) NOT NULL,
  scene_type VARCHAR(40) NOT NULL DEFAULT 'lunch',
  location VARCHAR(200) NOT NULL,
  dining_location_id UUID REFERENCES dining_locations(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  total_slots INT NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  related_card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  dingtalk_group_id VARCHAR(128),
  join_code VARCHAR(80),
  status VARCHAR(30) NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_appointment_scenes_type CHECK (scene_type IN ('lunch', 'coffee', 'sport', 'sharing', 'other')),
  CONSTRAINT chk_appointment_scenes_status CHECK (status IN ('open', 'full', 'cancelled', 'finished')),
  CONSTRAINT chk_appointment_scenes_total_slots CHECK (total_slots > 0)
);

CREATE INDEX idx_appointment_scenes_starts_at ON appointment_scenes(starts_at);
CREATE INDEX idx_appointment_scenes_status ON appointment_scenes(status);
CREATE INDEX idx_appointment_scenes_created_by ON appointment_scenes(created_by);

CREATE TABLE appointment_participants (
  scene_id UUID NOT NULL REFERENCES appointment_scenes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'joined',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  cancelled_at TIMESTAMPTZ,
  PRIMARY KEY (scene_id, user_id),
  CONSTRAINT chk_appointment_participants_status CHECK (status IN ('joined', 'cancelled', 'no_show'))
);

CREATE INDEX idx_appointment_participants_user_id ON appointment_participants(user_id);
CREATE INDEX idx_appointment_participants_status ON appointment_participants(status);

-- =========================
-- 6. Events & Calendar
-- One-to-many: users -> calendar_accounts
-- One-to-many: events -> event_calendar_subscriptions
-- Info cards can create reusable event rows, then each user subscription stores the DingTalk sync result.
-- =========================

CREATE TABLE calendar_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(40) NOT NULL DEFAULT 'dingtalk',
  provider_calendar_id VARCHAR(128),
  display_name VARCHAR(120) NOT NULL DEFAULT '我的日历',
  is_default BOOLEAN NOT NULL DEFAULT true,
  sync_status VARCHAR(30) NOT NULL DEFAULT 'active',
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_calendar_accounts_provider CHECK (provider IN ('dingtalk', 'local')),
  CONSTRAINT chk_calendar_accounts_sync_status CHECK (sync_status IN ('active', 'paused', 'failed'))
);

CREATE INDEX idx_calendar_accounts_user_id ON calendar_accounts(user_id);
CREATE UNIQUE INDEX uq_calendar_accounts_default ON calendar_accounts(user_id) WHERE is_default = true;

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  scope VARCHAR(120),
  theme VARCHAR(200),
  event_type VARCHAR(40) NOT NULL DEFAULT 'sharing',
  location VARCHAR(200),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  dingtalk_calendar_template_id VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_events_type CHECK (event_type IN ('meeting', 'sharing', 'activity', 'training'))
);

CREATE INDEX idx_events_starts_at ON events(starts_at);
CREATE INDEX idx_events_created_by ON events(created_by);
CREATE INDEX idx_events_source_card_id ON events(source_card_id);

CREATE TABLE event_calendar_subscriptions (
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  calendar_account_id UUID REFERENCES calendar_accounts(id) ON DELETE SET NULL,
  source_card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  dingtalk_calendar_event_id VARCHAR(128),
  status VARCHAR(30) NOT NULL DEFAULT 'subscribed',
  remind_minutes_before INT NOT NULL DEFAULT 10,
  sync_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  synced_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id),
  CONSTRAINT chk_event_calendar_subscriptions_status CHECK (status IN ('subscribed', 'cancelled')),
  CONSTRAINT chk_event_calendar_subscriptions_sync_status CHECK (sync_status IN ('pending', 'synced', 'failed'))
);

CREATE INDEX idx_event_calendar_subscriptions_user_id ON event_calendar_subscriptions(user_id);
CREATE INDEX idx_event_calendar_subscriptions_source_card_id ON event_calendar_subscriptions(source_card_id);
CREATE INDEX idx_event_calendar_subscriptions_sync_status ON event_calendar_subscriptions(sync_status);

-- =========================
-- 7. Help Box
-- One-to-many: users -> help_questions
-- One-to-many: help_questions -> help_answers
-- Many-to-many-like feedback: likes target questions/answers
-- =========================

CREATE TABLE help_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) UNIQUE NOT NULL,
  description TEXT,
  sort_order SMALLINT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  original_url TEXT NOT NULL,
  safe_url TEXT,
  mime_type VARCHAR(120),
  file_size_bytes BIGINT,
  desensitization_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_files_desensitization_status CHECK (desensitization_status IN ('pending', 'done', 'failed'))
);

CREATE INDEX idx_files_owner_id ON files(owner_id);

CREATE TABLE help_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  category_id UUID REFERENCES help_categories(id) ON DELETE SET NULL,
  title VARCHAR(160) NOT NULL,
  content TEXT NOT NULL,
  leaning VARCHAR(30) NOT NULL DEFAULT 'uncertain',
  status VARCHAR(30) NOT NULL DEFAULT 'submitted',
  user_scope VARCHAR(30) NOT NULL DEFAULT 'all',
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  attachment_file_id UUID REFERENCES files(id) ON DELETE SET NULL,
  likes_count INTEGER NOT NULL DEFAULT 0,
  dispatched_count INTEGER NOT NULL DEFAULT 0,
  relevance_hint TEXT,
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_help_questions_leaning CHECK (leaning IN ('life', 'work', 'uncertain')),
  CONSTRAINT chk_help_questions_status CHECK (status IN ('submitted', 'dispatched', 'expanding', 'mentor', 'answered', 'unresolved', 'closed')),
  CONSTRAINT chk_help_questions_user_scope CHECK (user_scope IN ('all', 'mine', 'to-answer'))
);

CREATE INDEX idx_help_questions_author_id ON help_questions(author_id);
CREATE INDEX idx_help_questions_category_id ON help_questions(category_id);
CREATE INDEX idx_help_questions_status_created_at ON help_questions(status, created_at DESC);
CREATE INDEX idx_help_questions_user_scope ON help_questions(user_scope);

CREATE TABLE help_question_tags (
  question_id UUID NOT NULL REFERENCES help_questions(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES interest_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, tag_id)
);

CREATE INDEX idx_help_question_tags_tag_id ON help_question_tags(tag_id);

CREATE TABLE help_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES help_questions(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  author_name_snapshot VARCHAR(80),
  avatar_text VARCHAR(16),
  department_name_snapshot VARCHAR(120),
  content TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  likes_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_help_answers_question_id ON help_answers(question_id);
CREATE INDEX idx_help_answers_author_id ON help_answers(author_id);

CREATE TABLE help_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES help_questions(id) ON DELETE CASCADE,
  answer_id UUID REFERENCES help_answers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_help_likes_one_target CHECK (
    (question_id IS NOT NULL AND answer_id IS NULL)
    OR (question_id IS NULL AND answer_id IS NOT NULL)
  ),
  CONSTRAINT uq_help_likes_question UNIQUE (user_id, question_id),
  CONSTRAINT uq_help_likes_answer UNIQUE (user_id, answer_id)
);

CREATE INDEX idx_help_likes_question_id ON help_likes(question_id);
CREATE INDEX idx_help_likes_answer_id ON help_likes(answer_id);

-- =========================
-- 8. Notifications
-- One-to-many: users -> notifications
-- =========================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template VARCHAR(40) NOT NULL,
  title VARCHAR(160) NOT NULL,
  body TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_notifications_template CHECK (template IN ('help_answered', 'report_ready', 'care_card', 'scene_reminder', 'system'))
);

CREATE INDEX idx_notifications_user_created_at ON notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id) WHERE read_at IS NULL;

-- =========================
-- 9. Admin Metrics, Risks & Audit
-- B-end should rely on aggregate/anonymized rows.
-- =========================

CREATE TABLE risk_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id UUID REFERENCES cohorts(id) ON DELETE SET NULL,
  category VARCHAR(80) NOT NULL,
  condition_code VARCHAR(80) NOT NULL,
  risk_level VARCHAR(20) NOT NULL,
  affected_count INT NOT NULL,
  triggered_rule TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  CONSTRAINT chk_risk_signals_level CHECK (risk_level IN ('low', 'medium', 'high')),
  CONSTRAINT chk_risk_signals_status CHECK (status IN ('pending', 'resolved', 'ignored')),
  CONSTRAINT chk_risk_signals_count CHECK (affected_count >= 0)
);

CREATE INDEX idx_risk_signals_cohort_status ON risk_signals(cohort_id, status);

CREATE TABLE admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(80) NOT NULL,
  resource_type VARCHAR(80) NOT NULL,
  resource_id UUID,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_admin_audit_logs_actor_id ON admin_audit_logs(actor_id);
CREATE INDEX idx_admin_audit_logs_resource ON admin_audit_logs(resource_type, resource_id);
CREATE INDEX idx_admin_audit_logs_created_at ON admin_audit_logs(created_at DESC);
