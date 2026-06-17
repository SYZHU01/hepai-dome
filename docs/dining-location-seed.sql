-- 和·拍吃饭地点样本数据
-- 用于午餐搭子卡片的应用内虚拟地图与路线提示。

INSERT INTO dining_locations (
  source_key,
  scene_location,
  area_name,
  venue_name,
  full_name,
  floor_label,
  zone_name,
  walking_minutes,
  crowd_hint,
  navigation_tip,
  map_x,
  map_y
) VALUES
  ('dining-001', '3号餐厅-老上海生煎房', '3号餐厅', '老上海生煎房', '3号餐厅 老上海生煎房', '一层西侧', 'C区', 6, '午高峰排队约 5 分钟', '到 3 号餐厅后往西侧小吃档口走。', 69, 40),
  ('dining-002', '园区B座负一楼-遇见轻食沙拉', '园区B座负一楼', '遇见轻食沙拉', '园区B座负一楼 遇见轻食沙拉', 'B1', 'B座', 8, '12:10 后人会变多', 'B座电梯到 B1，出电梯左手边。', 38, 66),
  ('dining-003', '2号食堂-兰州正宗牛肉面', '2号食堂', '兰州正宗牛肉面', '2号食堂 兰州正宗牛肉面', '二层北侧', 'B区', 7, '翻台快，适合赶时间', '上二层后沿北侧档口直走。', 55, 28),
  ('dining-004', '附近商圈-绿茶餐厅', '附近商圈', '绿茶餐厅', '附近商圈 绿茶餐厅', '商圈二层', '园区外', 12, '建议提前 5 分钟出发', '从园区南门出去，过天桥后上二层。', 80, 72),
  ('dining-005', '1号食堂-港式烧腊小站', '1号食堂', '港式烧腊小站', '1号食堂 港式烧腊小站', '一层东侧', 'A区', 5, '12:00 前比较好排', '进 1 号食堂后沿东侧窗口走。', 25, 35),
  ('dining-006', '3号食堂-川渝麻辣香锅', '3号食堂', '川渝麻辣香锅', '3号食堂 川渝麻辣香锅', '一层中区', 'C区', 6, '选菜区容易排队', '3 号食堂进门后走到中区热菜档。', 64, 52),
  ('dining-007', '园区A座一层-星巴克烘焙坊', '园区A座一层', '星巴克烘焙坊', '园区A座一层 星巴克烘焙坊', '一层大堂', 'A座', 4, '取餐口在右侧', '从 A 座大堂进入，靠近南侧玻璃门。', 30, 62),
  ('dining-008', '附近商圈-达美乐披萨', '附近商圈', '达美乐披萨', '附近商圈 达美乐披萨', '商圈一层', '园区外', 10, '门店座位较少', '从园区南门出去，沿商圈外侧步道走。', 84, 58),
  ('dining-009', '1号食堂-大众称菜区', '1号食堂', '大众称菜区', '1号食堂 大众称菜区', '一层中区', 'A区', 5, '称菜区动线快', '从 1 号食堂中门进入，看到称重台就是。', 27, 45),
  ('dining-010', '2号餐厅-创意湘菜馆', '2号餐厅', '创意湘菜馆', '2号餐厅 创意湘菜馆', '二层南侧', 'B区', 7, '适合 4-6 人拼桌', '到 2 号餐厅二层后，往南侧包间区方向走。', 58, 73)
ON CONFLICT (source_key) DO UPDATE SET
  scene_location = EXCLUDED.scene_location,
  area_name = EXCLUDED.area_name,
  venue_name = EXCLUDED.venue_name,
  full_name = EXCLUDED.full_name,
  floor_label = EXCLUDED.floor_label,
  zone_name = EXCLUDED.zone_name,
  walking_minutes = EXCLUDED.walking_minutes,
  crowd_hint = EXCLUDED.crowd_hint,
  navigation_tip = EXCLUDED.navigation_tip,
  map_x = EXCLUDED.map_x,
  map_y = EXCLUDED.map_y,
  updated_at = now();

DELETE FROM dining_location_route_steps
WHERE location_id IN (
  SELECT id
  FROM dining_locations
  WHERE source_key IN (
    'dining-001', 'dining-002', 'dining-003', 'dining-004', 'dining-005',
    'dining-006', 'dining-007', 'dining-008', 'dining-009', 'dining-010'
  )
);

INSERT INTO dining_location_route_steps (location_id, step_order, instruction)
SELECT id, 1, '从当前办公楼东门出发' FROM dining_locations WHERE source_key = 'dining-001'
UNION ALL SELECT id, 2, '沿主通道向南走到 3 号餐厅' FROM dining_locations WHERE source_key = 'dining-001'
UNION ALL SELECT id, 3, '进门后右转，走到西侧小吃档口' FROM dining_locations WHERE source_key = 'dining-001'
UNION ALL SELECT id, 1, '从办公区连廊进入 B 座' FROM dining_locations WHERE source_key = 'dining-002'
UNION ALL SELECT id, 2, '乘电梯到负一楼' FROM dining_locations WHERE source_key = 'dining-002'
UNION ALL SELECT id, 3, '出电梯左转，看到轻食档口' FROM dining_locations WHERE source_key = 'dining-002'
UNION ALL SELECT id, 1, '从办公楼中庭下楼' FROM dining_locations WHERE source_key = 'dining-003'
UNION ALL SELECT id, 2, '穿过北侧连廊到 2 号食堂' FROM dining_locations WHERE source_key = 'dining-003'
UNION ALL SELECT id, 3, '上二层后沿北侧档口直走' FROM dining_locations WHERE source_key = 'dining-003'
UNION ALL SELECT id, 1, '从园区南门出发' FROM dining_locations WHERE source_key = 'dining-004'
UNION ALL SELECT id, 2, '过天桥到附近商圈' FROM dining_locations WHERE source_key = 'dining-004'
UNION ALL SELECT id, 3, '上二层后向中庭方向走' FROM dining_locations WHERE source_key = 'dining-004'
UNION ALL SELECT id, 1, '从办公楼正门出发' FROM dining_locations WHERE source_key = 'dining-005'
UNION ALL SELECT id, 2, '向东走到 1 号食堂' FROM dining_locations WHERE source_key = 'dining-005'
UNION ALL SELECT id, 3, '进门后沿东侧窗口直走' FROM dining_locations WHERE source_key = 'dining-005'
UNION ALL SELECT id, 1, '沿主通道到 3 号食堂' FROM dining_locations WHERE source_key = 'dining-006'
UNION ALL SELECT id, 2, '从中门进入' FROM dining_locations WHERE source_key = 'dining-006'
UNION ALL SELECT id, 3, '走到中区热菜档口' FROM dining_locations WHERE source_key = 'dining-006'
UNION ALL SELECT id, 1, '从当前办公区进入 A 座大堂' FROM dining_locations WHERE source_key = 'dining-007'
UNION ALL SELECT id, 2, '沿大堂向南侧玻璃门走' FROM dining_locations WHERE source_key = 'dining-007'
UNION ALL SELECT id, 3, '到咖啡取餐口碰头' FROM dining_locations WHERE source_key = 'dining-007'
UNION ALL SELECT id, 1, '从园区南门出发' FROM dining_locations WHERE source_key = 'dining-008'
UNION ALL SELECT id, 2, '沿商圈外侧步道向东走' FROM dining_locations WHERE source_key = 'dining-008'
UNION ALL SELECT id, 3, '到一层披萨门店碰头' FROM dining_locations WHERE source_key = 'dining-008'
UNION ALL SELECT id, 1, '从办公楼正门出发' FROM dining_locations WHERE source_key = 'dining-009'
UNION ALL SELECT id, 2, '向东走到 1 号食堂' FROM dining_locations WHERE source_key = 'dining-009'
UNION ALL SELECT id, 3, '从中门进入后走到称重台' FROM dining_locations WHERE source_key = 'dining-009'
UNION ALL SELECT id, 1, '从办公楼中庭下楼' FROM dining_locations WHERE source_key = 'dining-010'
UNION ALL SELECT id, 2, '穿过连廊到 2 号餐厅' FROM dining_locations WHERE source_key = 'dining-010'
UNION ALL SELECT id, 3, '上二层后往南侧包间区走' FROM dining_locations WHERE source_key = 'dining-010';
