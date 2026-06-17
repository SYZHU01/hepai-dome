-- Help Box sample seed data from 求助盒子.pdf
-- Run after docs/database-schema.sql.

INSERT INTO help_categories (name, description, sort_order)
VALUES
  ('考勤与请假', '考勤与请假类求助样本', 1),
  ('办公设备与环境', '办公设备与环境类求助样本', 2),
  ('财务报销与合同', '财务报销与合同类求助样本', 3),
  ('内容合规与风控', '内容合规与风控类求助样本', 4),
  ('薪酬福利与HR', '薪酬福利与HR类求助样本', 5),
  ('器材与数字资产', '器材与数字资产类求助样本', 6),
  ('员工就餐与生活', '员工就餐与生活类求助样本', 7),
  ('业务激励与制度', '业务激励与制度类求助样本', 8)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order;

INSERT INTO interest_tags (label, emoji, category, is_system)
VALUES
  ('考勤制度', NULL, '求助盒子', true),
  ('打卡规则', NULL, '求助盒子', true),
  ('办公设备', NULL, '求助盒子', true),
  ('IT求助', NULL, '求助盒子', true),
  ('茶水间', NULL, '求助盒子', true),
  ('新人指南', NULL, '求助盒子', true),
  ('加班核算', NULL, '求助盒子', true),
  ('审批流程', NULL, '求助盒子', true),
  ('财务报销', NULL, '求助盒子', true),
  ('日常采购', NULL, '求助盒子', true),
  ('弹性工时', NULL, '求助盒子', true),
  ('器材管理', NULL, '求助盒子', true),
  ('行政支持', NULL, '求助盒子', true),
  ('HR政策', NULL, '求助盒子', true),
  ('年假', NULL, '求助盒子', true),
  ('版权风控', NULL, '求助盒子', true),
  ('内容合规', NULL, '求助盒子', true),
  ('办公网络', NULL, '求助盒子', true),
  ('请假流程', NULL, '求助盒子', true),
  ('会议室', NULL, '求助盒子', true),
  ('行政指南', NULL, '求助盒子', true),
  ('业绩奖励', NULL, '求助盒子', true),
  ('爆款激励', NULL, '求助盒子', true),
  ('器材报损', NULL, '求助盒子', true),
  ('行政政策', NULL, '求助盒子', true),
  ('数字资产', NULL, '求助盒子', true),
  ('离职交接', NULL, '求助盒子', true),
  ('薪酬福利', NULL, '求助盒子', true),
  ('HR答疑', NULL, '求助盒子', true),
  ('商务合同', NULL, '求助盒子', true),
  ('食堂就餐', NULL, '求助盒子', true),
  ('加班福利', NULL, '求助盒子', true),
  ('商业机密', NULL, '求助盒子', true),
  ('合规风控', NULL, '求助盒子', true),
  ('调休清零', NULL, '求助盒子', true),
  ('流程审批', NULL, '求助盒子', true),
  ('加班调休', NULL, '求助盒子', true),
  ('定损赔偿', NULL, '求助盒子', true),
  ('数据造假', NULL, '求助盒子', true),
  ('红线行为', NULL, '求助盒子', true)
ON CONFLICT (label) DO UPDATE SET
  category = EXCLUDED.category,
  is_system = true;

INSERT INTO help_questions (
  id, category_id, title, content, leaning, status, user_scope, is_anonymous,
  likes_count, dispatched_count, relevance_hint, answered_at, created_at, updated_at
)
VALUES
  ('00000000-0000-4000-8000-000000003101', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '单月迟到几次会开始扣钱', '这周因为早高峰堵车，踩点晚了几分钟。请问公司规定单月迟到或早退，每次 15 分钟内，有几次豁免机会？超过 3 次后是怎么扣款的？', 'work', 'answered', 'all', true, 12, 0, NULL, now(), now() - interval '1 hours', now() - interval '0 hours'),
  ('00000000-0000-4000-8000-000000003102', (SELECT id FROM help_categories WHERE name = '办公设备与环境'), '3号楼的公共打印机怎么连接', '刚入职第一天，需要打印一份入职材料。请问大家 3 号楼办公区的打印机 IP 地址是多少？电脑直连需要找 IT 部门开通权限吗？', 'work', 'dispatched', 'all', true, 4, 3, '你近期回答过类似的设备与行政流程问题', NULL, now() - interval '2 hours', now() - interval '1 hours'),
  ('00000000-0000-4000-8000-000000003103', (SELECT id FROM help_categories WHERE name = '办公设备与环境'), '茶水间的咖啡机怎么使用，收费吗', '想去茶水间接杯咖啡，发现是一台没见过的半自动咖啡机。请问这个是免费提供给员工的吗？旁边的制冰机是不是可以直接用？', 'life', 'answered', 'all', true, 35, 0, NULL, now(), now() - interval '3 hours', now() - interval '2 hours'),
  ('00000000-0000-4000-8000-000000003104', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '晚上留在公司剪视频没提审批，能算加班吗', '昨天为了赶一个急稿视频，自己在公司熬到了晚上 11 点，但是事前忘记在系统里提审批了。这种未经审批自行滞留公司的情况还能核算加班吗？', 'work', 'answered', 'all', true, 41, 0, NULL, now(), now() - interval '4 hours', now() - interval '3 hours'),
  ('00000000-0000-4000-8000-000000003105', (SELECT id FROM help_categories WHERE name = '财务报销与合同'), '买拍摄道具花了 1500 元，报销需要几层审批', '为短视频买了一些场景道具，金额小于两千块。请问这种单笔小于 2000 元的支出，是不是经部门主管和财务审查后，出纳就可以直接排款了？', 'work', 'submitted', 'all', true, 8, 0, NULL, NULL, now() - interval '5 hours', now() - interval '4 hours'),
  ('00000000-0000-4000-8000-000000003106', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '夜班热点编辑可以申请弹性打卡吗', '我负责深夜热点追踪。请问经部门主管及人事部批准后实行弹性工时制，每周累计工时最低是要求多少小时？', 'work', 'answered', 'all', true, 22, 0, NULL, now(), now() - interval '6 hours', now() - interval '5 hours'),
  ('00000000-0000-4000-8000-000000003107', (SELECT id FROM help_categories WHERE name = '器材与数字资产'), '借用公司的电影机和无人机需要走什么流程', '下周接了个商单，需要用到公司的高配置摄像机。请问领用高价值设备是不是必须在行政部进行纸质或线上单据登记？', 'work', 'dispatched', 'all', true, 6, 3, '你近期回答过类似的设备与行政流程问题', NULL, now() - interval '7 hours', now() - interval '6 hours'),
  ('00000000-0000-4000-8000-000000003108', (SELECT id FROM help_categories WHERE name = '薪酬福利与HR'), '试用期期间可以申请休年假吗', '之前在上一家公司攒了一些工龄，今年还有几天法定的年假没休完。请问在咱们公司试用期期间可以提年假流程吗？', 'work', 'answered', 'all', true, 66, 0, NULL, now(), now() - interval '8 hours', now() - interval '7 hours'),
  ('00000000-0000-4000-8000-000000003109', (SELECT id FROM help_categories WHERE name = '内容合规与风控'), '剪辑商单视频想用某热门 BGM，可以直接用吗', '客户定制的商单广告想用抖音热门背景音乐和网红字体。如果使用了未经授权的素材，导致公司面临外部索赔，个人会被追偿和解除劳动合同吗？', 'work', 'answered', 'all', true, 102, 0, NULL, now(), now() - interval '9 hours', now() - interval '8 hours'),
  ('00000000-0000-4000-8000-000000003110', (SELECT id FROM help_categories WHERE name = '办公设备与环境'), '居家办公时如何连入公司 VPN', '这周末可能需要在家处理一些紧急的测试数据。请问公司有提供给员工居家使用的 VPN 客户端吗？是在内网哪里下载安装包呀？', 'work', 'answered', 'all', true, 2, 0, NULL, now(), now() - interval '10 hours', now() - interval '9 hours'),
  ('00000000-0000-4000-8000-000000003111', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '连续请 3 天以上的病假，审批需要走到哪一级', '最近生病需要连续请假 4 天。请问这种超过 3 天以上的假期，是不是需要人事行政部复核后，由分管副总或总经理终审？', 'work', 'submitted', 'all', true, 5, 0, NULL, NULL, now() - interval '11 hours', now() - interval '10 hours'),
  ('00000000-0000-4000-8000-000000003112', (SELECT id FROM help_categories WHERE name = '办公设备与环境'), '如何预定带有投影仪的大会议室', '下周二有个重要的外部客户要来拜访，需要预定一个能容纳 10 人以上并带有投影设备的会议室。请问是在钉钉的工作台里直接申请吗？', 'work', 'answered', 'all', true, 18, 0, NULL, now(), now() - interval '12 hours', now() - interval '11 hours'),
  ('00000000-0000-4000-8000-000000003113', (SELECT id FROM help_categories WHERE name = '业务激励与制度'), '小红书单条视频播放破 100 万，爆款奖金是多少', '昨天发的一条种草视频自然流量爆了。请问单条视频播放量突破 100 万，给核心创作团队的单次现金激励是不是 500 到 2000 元？', 'work', 'answered', 'all', true, 150, 0, NULL, now(), now() - interval '13 hours', now() - interval '12 hours'),
  ('00000000-0000-4000-8000-000000003114', (SELECT id FROM help_categories WHERE name = '器材与数字资产'), '外拍时不小心导致镜头摔坏，最高赔偿标准是多少', '今天外出拍摄没做好防护导致镜头磕碰坏了。请问因个人疏忽导致的设备损坏，需要承担的经济赔偿最高会超过市场价的 70% 吗？', 'work', 'dispatched', 'all', true, 7, 3, '你近期回答过类似的设备与行政流程问题', NULL, now() - interval '14 hours', now() - interval '13 hours'),
  ('00000000-0000-4000-8000-000000003115', (SELECT id FROM help_categories WHERE name = '器材与数字资产'), '离职时，用个人手机号注册的官方抖音号怎么处理', '因平台规则，我用私人手机号实名绑定了公司矩阵账号。离职时，是不是必须无条件配合公司完成账号主体变更和解绑？', 'work', 'submitted', 'all', true, 9, 0, NULL, NULL, now() - interval '15 hours', now() - interval '14 hours'),
  ('00000000-0000-4000-8000-000000003116', (SELECT id FROM help_categories WHERE name = '薪酬福利与HR'), '公司每个月的发薪日是几号呀，工资条密码是多少', '刚入职不久，想了解一下咱们公司每个月的常规发薪日是哪一天。另外通过邮件发送的电子工资条，默认的解压密码是身份证后六位吗？', 'work', 'answered', 'all', true, 88, 0, NULL, now(), now() - interval '16 hours', now() - interval '15 hours'),
  ('00000000-0000-4000-8000-000000003117', (SELECT id FROM help_categories WHERE name = '财务报销与合同'), '年度合作合同审批完，公章去哪盖', '和客户签的商单合同，法务和财务都审核完了，总经理也线上批示了。请问加盖公章和合同章并登记归档，是找行政部吗？', 'work', 'answered', 'all', true, 24, 0, NULL, now(), now() - interval '17 hours', now() - interval '16 hours'),
  ('00000000-0000-4000-8000-000000003118', (SELECT id FROM help_categories WHERE name = '员工就餐与生活'), '公司食堂晚上营业吗，加班有餐补吗', '最近几个项目经常需要加班到晚上 8 点以后。想问一下 3 号食堂晚上一般开到几点？如果是提了加班审批的，晚餐会有免费餐补吗？', 'life', 'answered', 'all', true, 75, 0, NULL, now(), now() - interval '18 hours', now() - interval '17 hours'),
  ('00000000-0000-4000-8000-000000003119', (SELECT id FROM help_categories WHERE name = '内容合规与风控'), '可以把直播间的高转化 ROI 截图发朋友圈吗', '今天直播间数据很好，想把账号后台的收益明细截图发个朋友圈。请问投流 ROI 核心转化数据和收益明细属于绝对商业机密吗，可以对外分享吗？', 'work', 'submitted', 'all', true, 11, 0, NULL, NULL, now() - interval '19 hours', now() - interval '18 hours'),
  ('00000000-0000-4000-8000-000000003120', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '积攒的调休假有有效期限制吗', '前两个月项目太忙攒了 3 天调休一直没时间休。请问调休假是不是需要在产生之日起的 3 个月内使用完毕，逾期会自动失效清零？', 'work', 'answered', 'all', true, 134, 0, NULL, now(), now() - interval '20 hours', now() - interval '19 hours'),
  ('00000000-0000-4000-8000-000000003121', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '夜班热点编辑可以申请弹性打卡吗', '我负责深夜热点追踪，经常熬夜跟进突发新闻。请问能否经部门主管及人事部批准实行弹性工时制？每周累计工时底线是多少？', 'work', 'dispatched', 'to-answer', true, 3, 3, '你曾参与过人事考勤规则的优化', NULL, now() - interval '21 hours', now() - interval '20 hours'),
  ('00000000-0000-4000-8000-000000003122', (SELECT id FROM help_categories WHERE name = '内容合规与风控'), '剪辑商单视频想用某热门 BGM，可以直接用吗', '客户定制的商单广告，想用未经授权的网红字体和热门背景音乐。如果不走公司官方购买的商用库及开源免费素材，会有什么风险？', 'work', 'dispatched', 'to-answer', true, 4, 3, '你的业务标签里贴着“法务合规”和“风控审查”', NULL, now() - interval '22 hours', now() - interval '21 hours'),
  ('00000000-0000-4000-8000-000000003123', (SELECT id FROM help_categories WHERE name = '财务报销与合同'), '和 MCN 签 2 万元的年度合作合同，公章去哪盖', '谈定了一家大额商务合作。法务审查和财务审核都已完成，请问最后一步是由总经理线上批示后找行政部加盖公章吗？', 'work', 'dispatched', 'to-answer', true, 2, 3, '你是部门里处理审批流转的熟手', NULL, now() - interval '23 hours', now() - interval '22 hours'),
  ('00000000-0000-4000-8000-000000003124', (SELECT id FROM help_categories WHERE name = '考勤与请假'), '周末外出全程跟播，调休额度怎么算', '上周末被安排去外场全程跟播带货直播。这种法定节假日或周末因项目执行产生的加班，调休比例是 1:1 吗？调休假需在几个月内休完？', 'work', 'dispatched', 'mine', true, 0, 3, '已送达可能知道的同事', NULL, now() - interval '24 hours', now() - interval '23 hours'),
  ('00000000-0000-4000-8000-000000003125', (SELECT id FROM help_categories WHERE name = '器材与数字资产'), '外拍时不小心导致无人机炸机，最高赔偿标准是多少', '今天外出拍摄，操作失误导致无人机撞树损坏。请问这种个人疏忽导致设备损坏，需要承担最高不超过设备当前市场价值 70% 的经济赔偿吗？', 'work', 'answered', 'mine', true, 2, 0, NULL, now(), now() - interval '25 hours', now() - interval '24 hours'),
  ('00000000-0000-4000-8000-000000003126', (SELECT id FROM help_categories WHERE name = '内容合规与风控'), '为了完成 KPIs 买虚假粉丝，查出来会被辞退吗', '听说有人采用外挂、购买虚假粉丝等欺诈手段伪造运营数据骗取爆款奖金。请问这种行为被发现后，公司有权无偿解除劳动合同并视情节移交司法机关吗？', 'work', 'answered', 'mine', true, 1, 0, NULL, now(), now() - interval '26 hours', now() - interval '25 hours')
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
SELECT '00000000-0000-4000-8000-000000003101'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '考勤制度'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003101'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '打卡规则'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003102'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '办公设备'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003102'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'IT求助'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003103'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '茶水间'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003103'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '新人指南'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003104'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '加班核算'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003104'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '审批流程'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003105'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '财务报销'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003105'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '日常采购'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003106'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '考勤制度'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003106'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '弹性工时'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003107'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '器材管理'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003107'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '行政支持'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003108'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'HR政策'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003108'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '年假'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003109'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '版权风控'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003109'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '内容合规'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003110'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '办公网络'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003110'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'IT求助'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003111'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '请假流程'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003111'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'HR政策'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003112'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '会议室'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003112'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '行政指南'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003113'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '业绩奖励'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003113'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '爆款激励'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003114'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '器材报损'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003114'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '行政政策'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003115'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '数字资产'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003115'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '离职交接'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003116'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '薪酬福利'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003116'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'HR答疑'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003117'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '商务合同'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003117'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '审批流程'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003118'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '食堂就餐'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003118'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '加班福利'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003119'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '商业机密'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003119'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '合规风控'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003120'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '调休清零'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003120'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'HR政策'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003121'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '考勤制度'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003121'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '弹性工时'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003122'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '版权风控'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003122'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '内容合规'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003123'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '商务合同'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003123'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '流程审批'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003124'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '加班调休'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003124'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = 'HR政策'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003125'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '器材报损'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003125'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '定损赔偿'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003126'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '数据造假'
UNION ALL
SELECT '00000000-0000-4000-8000-000000003126'::uuid AS question_id, id AS tag_id FROM interest_tags WHERE label = '红线行为'
ON CONFLICT (question_id, tag_id) DO NOTHING;

INSERT INTO help_answers (
  id, question_id, author_name_snapshot, avatar_text, department_name_snapshot,
  content, is_anonymous, likes_count, created_at, updated_at
)
VALUES
  ('00000000-0000-4000-8000-000000004101', '00000000-0000-4000-8000-000000003101', '匿名同期', '👤', NULL, '每月会有少量迟到豁免，超过后会按考勤规则扣减。建议在考勤页查看当月记录，必要时补充异常说明。', true, 12, now() - interval '3 hours', now() - interval '2 hours'),
  ('00000000-0000-4000-8000-000000004102', '00000000-0000-4000-8000-000000003103', '匿名同期', '👤', NULL, '咖啡机和制冰机都可以直接用。第一次可以先看机器旁边的小贴纸，清洁手柄和接水盘记得顺手处理一下。', true, 35, now() - interval '4 hours', now() - interval '3 hours'),
  ('00000000-0000-4000-8000-000000004103', '00000000-0000-4000-8000-000000003104', '匿名同事', '👤', NULL, '一般需要事前审批。已经发生的情况可以尽快补说明，让主管确认是否属于项目紧急工作。', true, 41, now() - interval '5 hours', now() - interval '4 hours'),
  ('00000000-0000-4000-8000-000000004104', '00000000-0000-4000-8000-000000003106', '匿名同期', '👤', NULL, '弹性工时需要部门主管和人事一起确认，重点看岗位排班和周累计工时。建议先让主管发起申请，再由 HR 确认口径。', true, 22, now() - interval '6 hours', now() - interval '5 hours'),
  ('00000000-0000-4000-8000-000000004105', '00000000-0000-4000-8000-000000003108', '匿名同事', '👤', NULL, '试用期通常也可以发起休假申请，具体可休天数看入职日期和系统折算。先在休假页看余额，再和主管确认时间。', true, 66, now() - interval '7 hours', now() - interval '6 hours'),
  ('00000000-0000-4000-8000-000000004106', '00000000-0000-4000-8000-000000003109', '合规同事', '合', '法务合规部', '商单内容不要直接使用未授权音乐和字体。建议走公司素材库或采购授权，客户指定素材也需要留存授权证明。', false, 102, now() - interval '8 hours', now() - interval '7 hours'),
  ('00000000-0000-4000-8000-000000004107', '00000000-0000-4000-8000-000000003110', 'IT服务台', 'IT', 'IT 桌面服务部', '工作台搜索“远程办公”，里面有客户端下载和连接说明。首次使用需要按页面提示完成一次安全确认。', false, 2, now() - interval '9 hours', now() - interval '8 hours'),
  ('00000000-0000-4000-8000-000000004108', '00000000-0000-4000-8000-000000003112', '行政同事', '行', '行政服务', '可以在工作台的日程里预定会议室，筛选“10 人以上”和“投影设备”。外部客户到访记得同步提交访客信息。', false, 18, now() - interval '10 hours', now() - interval '9 hours'),
  ('00000000-0000-4000-8000-000000004109', '00000000-0000-4000-8000-000000003113', '运营同事', '运', '内容运营部', '爆款激励会看播放量、转化和是否为原创核心产出。金额区间需要按当期激励规则确认，建议保留数据截图和发布链接。', false, 150, now() - interval '11 hours', now() - interval '10 hours'),
  ('00000000-0000-4000-8000-000000004110', '00000000-0000-4000-8000-000000003116', 'HR同事', 'HR', '薪酬福利部', '发薪日和工资条说明以薪酬通知为准。工资条密码不要在公开区讨论，可以在薪酬页面查看安全提示。', false, 88, now() - interval '12 hours', now() - interval '11 hours'),
  ('00000000-0000-4000-8000-000000004111', '00000000-0000-4000-8000-000000003117', '行政同事', '行', '行政服务', '审批完成后在合同用印入口提交用印申请，带上合同编号和审批记录。线下盖章后会做归档登记。', false, 24, now() - interval '13 hours', now() - interval '12 hours'),
  ('00000000-0000-4000-8000-000000004112', '00000000-0000-4000-8000-000000003118', '匿名同期', '👤', NULL, '3 号食堂晚餐一般到晚上 8 点左右。是否有餐补要看加班审批和当天通知，建议先看工作台里的餐补规则。', true, 75, now() - interval '14 hours', now() - interval '13 hours'),
  ('00000000-0000-4000-8000-000000004113', '00000000-0000-4000-8000-000000003120', 'HR同事', 'HR', '员工关系部', '调休有效期以系统里生成的到期日为准。建议在休假页面看每一笔调休额度，不同来源可能到期时间不同。', false, 134, now() - interval '15 hours', now() - interval '14 hours'),
  ('00000000-0000-4000-8000-000000004114', '00000000-0000-4000-8000-000000003125', '匿名同事', '👤', NULL, '先走设备报损和定损流程，不要自己估价。是否需要个人承担、承担多少，要看损坏原因和最终定损记录。', true, 2, now() - interval '16 hours', now() - interval '15 hours'),
  ('00000000-0000-4000-8000-000000004115', '00000000-0000-4000-8000-000000003125', '行政同事', '行', '行政服务', '建议尽快提交事故说明和设备照片，交由设备管理员登记。后续会按制度和实际情况处理。', false, 1, now() - interval '17 hours', now() - interval '16 hours'),
  ('00000000-0000-4000-8000-000000004116', '00000000-0000-4000-8000-000000003126', '合规同事', '合', '法务合规部', '不要碰这类行为。虚假数据会影响业务判断，也可能触发纪律处理。遇到压力先和主管确认真实目标和可行方案。', false, 1, now() - interval '18 hours', now() - interval '17 hours')
ON CONFLICT (id) DO UPDATE SET
  author_name_snapshot = EXCLUDED.author_name_snapshot,
  avatar_text = EXCLUDED.avatar_text,
  department_name_snapshot = EXCLUDED.department_name_snapshot,
  content = EXCLUDED.content,
  is_anonymous = EXCLUDED.is_anonymous,
  likes_count = EXCLUDED.likes_count,
  updated_at = now();
