-- 和·拍「同期伙伴卡」单条样本数据
-- 当前原型保留 1 张同期伙伴卡，用于首页首卡展示。
-- Usage: run after docs/database-schema.sql.

INSERT INTO card_templates (
  id,
  type,
  badge,
  content_template,
  target_group,
  onboarding_trigger_day,
  is_active
) VALUES (
  '00000000-0000-0000-0000-00000000c101',
  'peer',
  '同期伙伴',
  '今天，有 {N} 位和你同周入职的{岗位类}同事在公司里。其中来自{部门}的{昵称}喜欢 {兴趣1} 和 {兴趣2}。',
  '同周入职新人',
  1,
  true
) ON CONFLICT (id) DO UPDATE SET
  badge = EXCLUDED.badge,
  content_template = EXCLUDED.content_template,
  target_group = EXCLUDED.target_group,
  onboarding_trigger_day = EXCLUDED.onboarding_trigger_day,
  is_active = EXCLUDED.is_active,
  updated_at = now();

INSERT INTO interest_tags (id, label, emoji, category, is_system) VALUES
  ('00000000-0000-0000-0000-00000000a001', 'Livehouse', '🎵', '娱乐', true),
  ('00000000-0000-0000-0000-00000000a002', '猫狗双全', '🐱', '生活', true)
ON CONFLICT (label) DO UPDATE SET
  emoji = EXCLUDED.emoji,
  category = EXCLUDED.category,
  is_system = EXCLUDED.is_system;

INSERT INTO peer_recommendation_profiles (
  id,
  source_user_key,
  nickname,
  avatar_text,
  department_name_snapshot,
  job_category
) VALUES (
  '00000000-0000-0000-0000-00000000b001',
  'peer_2026_001',
  '小张',
  '张',
  '数据组',
  '运营类'
) ON CONFLICT (source_user_key) DO UPDATE SET
  nickname = EXCLUDED.nickname,
  avatar_text = EXCLUDED.avatar_text,
  department_name_snapshot = EXCLUDED.department_name_snapshot,
  job_category = EXCLUDED.job_category,
  updated_at = now();

WITH profile_tag_rows(profile_key, tag_label, display_order) AS (
  VALUES
    ('peer_2026_001', 'Livehouse', 1),
    ('peer_2026_001', '猫狗双全', 2)
)
INSERT INTO peer_recommendation_profile_tags (profile_id, tag_id, display_order)
SELECT p.id, t.id, r.display_order
FROM profile_tag_rows r
JOIN peer_recommendation_profiles p ON p.source_user_key = r.profile_key
JOIN interest_tags t ON t.label = r.tag_label
ON CONFLICT (profile_id, tag_id) DO UPDATE SET
  display_order = EXCLUDED.display_order;

WITH recommendation_rows(
  id,
  source_card_key,
  sample_target_user_key,
  profile_key,
  total_peers,
  push_day,
  render_text,
  source_payload
) AS (
  VALUES (
    '00000000-0000-0000-0000-00000000d001'::uuid,
    'CARD_PEER_001',
    'user_2026_001',
    'peer_2026_001',
    3,
    1,
    '今天，有 3 位和你同周入职的运营类同事在公司里。其中来自数据组的小张喜欢 🎵Livehouse 和 🐱猫狗双全。',
    '{"template_id":"peer_card_v1","total_peers":3,"job_category":"运营类","department":"数据组","nickname":"小张","interests":["🎵Livehouse","🐱猫狗双全"],"target_user_id":"user_2026_001"}'::jsonb
  )
)
INSERT INTO peer_card_recommendations (
  id,
  template_id,
  source_card_key,
  sample_target_user_key,
  highlighted_profile_id,
  total_peers,
  push_day,
  render_text,
  source_payload
)
SELECT
  r.id,
  '00000000-0000-0000-0000-00000000c101',
  r.source_card_key,
  r.sample_target_user_key,
  p.id,
  r.total_peers,
  r.push_day,
  r.render_text,
  r.source_payload
FROM recommendation_rows r
JOIN peer_recommendation_profiles p ON p.source_user_key = r.profile_key
ON CONFLICT (source_card_key) DO UPDATE SET
  sample_target_user_key = EXCLUDED.sample_target_user_key,
  highlighted_profile_id = EXCLUDED.highlighted_profile_id,
  total_peers = EXCLUDED.total_peers,
  push_day = EXCLUDED.push_day,
  render_text = EXCLUDED.render_text,
  source_payload = EXCLUDED.source_payload,
  updated_at = now();
