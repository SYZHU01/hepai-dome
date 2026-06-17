import { writeFileSync } from 'node:fs';
import { HELP_BOX_CATEGORY_LABELS, HELP_BOX_QUESTION_SAMPLES } from '../src/data/helpBoxSamples';

const sqlString = (value: string | undefined | null) => {
  if (value == null) return 'NULL';
  return `'${String(value).replace(/'/g, "''")}'`;
};

const sampleUuid = (offset: number) => `00000000-0000-4000-8000-${String(offset).padStart(12, '0')}`;

const questionUuidMap = new Map(
  HELP_BOX_QUESTION_SAMPLES.map((question, index) => [question.id, sampleUuid(3101 + index)]),
);

const categoryForQuestion = (tags: string[]) => {
  if (tags.some((tag) => ['考勤制度', '打卡规则', '加班核算', '弹性工时', '请假流程', '加班调休', '调休清零'].includes(tag))) {
    return '考勤与请假';
  }
  if (tags.some((tag) => ['办公设备', 'IT求助', '茶水间', '新人指南', '会议室', '行政指南'].includes(tag))) {
    return '办公设备与环境';
  }
  if (tags.some((tag) => ['财务报销', '日常采购', '商务合同', '审批流程', '流程审批'].includes(tag))) {
    return '财务报销与合同';
  }
  if (tags.some((tag) => ['版权风控', '内容合规', '商业机密', '合规风控', '数据造假', '红线行为'].includes(tag))) {
    return '内容合规与风控';
  }
  if (tags.some((tag) => ['器材管理', '行政支持', '器材报损', '行政政策', '数字资产', '离职交接', '定损赔偿'].includes(tag))) {
    return '器材与数字资产';
  }
  if (tags.some((tag) => ['食堂就餐'].includes(tag))) {
    return '员工就餐与生活';
  }
  if (tags.some((tag) => ['HR政策', '年假', '薪酬福利', 'HR答疑', '加班福利'].includes(tag))) {
    return '薪酬福利与HR';
  }
  return '业务激励与制度';
};

const categoryRows = HELP_BOX_CATEGORY_LABELS.map((name, index) => {
  return `  (${sqlString(name)}, ${sqlString(`${name}类求助样本`)}, ${index + 1})`;
}).join(',\n');

const allTags = [...new Set(HELP_BOX_QUESTION_SAMPLES.flatMap((question) => question.tags))];
const tagRows = allTags.map((label) => {
  return `  (${sqlString(label)}, NULL, '求助盒子', true)`;
}).join(',\n');

const questionRows = HELP_BOX_QUESTION_SAMPLES.map((question, index) => {
  const status = question.answered ? 'answered' : (question.backendStatus || 'submitted');
  const questionId = questionUuidMap.get(question.id);
  const category = categoryForQuestion(question.tags);

  return [
    `  ('${questionId}'`,
    `(SELECT id FROM help_categories WHERE name = ${sqlString(category)})`,
    sqlString(question.title),
    sqlString(question.content),
    `'${question.leaning}'`,
    `'${status}'`,
    `'${question.userScope}'`,
    'true',
    String(question.likes),
    String(question.dispatchedCount || 0),
    sqlString(question.relevanceHint),
    question.answered ? 'now()' : 'NULL',
    `now() - interval '${index + 1} hours'`,
    `now() - interval '${index} hours')`,
  ].join(', ');
}).join(',\n');

const questionTagRows = HELP_BOX_QUESTION_SAMPLES.flatMap((question) => {
  return question.tags.map((tag) => {
    const questionId = questionUuidMap.get(question.id);
    return `SELECT '${questionId}'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = ${sqlString(tag)}`;
  });
}).join('\nUNION ALL\n');

let answerIndex = 1;
const answerRows = HELP_BOX_QUESTION_SAMPLES.flatMap((question) => {
  return question.answers.map((answer) => {
    const answerId = sampleUuid(4100 + answerIndex);
    answerIndex += 1;
    return [
      `  ('${answerId}'`,
      `'${questionUuidMap.get(question.id)}'`,
      sqlString(answer.author),
      sqlString(answer.avatar),
      sqlString(answer.department),
      sqlString(answer.content),
      answer.isAnonymous ? 'true' : 'false',
      String(answer.likes),
      `now() - interval '${answerIndex + 1} hours'`,
      `now() - interval '${answerIndex} hours')`,
    ].join(', ');
  });
}).join(',\n');

const sql = `-- Help Box sample seed data from 求助盒子.pdf
-- Run after docs/database-schema.sql.

INSERT INTO help_categories (name, description, sort_order)
VALUES
${categoryRows}
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order;

INSERT INTO interest_tags (label, emoji, category, is_system)
VALUES
${tagRows}
ON CONFLICT (label) DO UPDATE SET
  category = EXCLUDED.category,
  is_system = true;

INSERT INTO help_questions (
  id, category_id, title, content, leaning, status, user_scope, is_anonymous,
  likes_count, dispatched_count, relevance_hint, answered_at, created_at, updated_at
)
VALUES
${questionRows}
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  title = EXCLUDED.title,
  content = EXCLUDED.content,
  leaning = EXCLUDED.leaning,
  status = EXCLUDED.status,
  user_scope = EXCLUDED.user_scope,
  likes_count = EXCLUDED.likes_count,
  dispatched_count = EXCLUDED.dispatched_count,
  relevance_hint = EXCLUDED.relevance_hint,
  answered_at = EXCLUDED.answered_at,
  updated_at = now();

INSERT INTO help_question_tags (question_id, tag_id)
${questionTagRows}
ON CONFLICT (question_id, tag_id) DO NOTHING;

INSERT INTO help_answers (
  id, question_id, author_name_snapshot, avatar_text, department_name_snapshot,
  content, is_anonymous, likes_count, created_at, updated_at
)
VALUES
${answerRows}
ON CONFLICT (id) DO UPDATE SET
  author_name_snapshot = EXCLUDED.author_name_snapshot,
  avatar_text = EXCLUDED.avatar_text,
  department_name_snapshot = EXCLUDED.department_name_snapshot,
  content = EXCLUDED.content,
  is_anonymous = EXCLUDED.is_anonymous,
  likes_count = EXCLUDED.likes_count,
  updated_at = now();
`;

writeFileSync('docs/help-box-seed.sql', sql);
