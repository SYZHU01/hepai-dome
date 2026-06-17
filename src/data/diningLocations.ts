export interface DiningLocation {
  id: string;
  sceneLocation: string;
  area: string;
  venue: string;
  fullName: string;
  floor: string;
  zone: string;
  walkingMinutes: number;
  crowdHint: string;
  navigationTip: string;
  mapPoint: {
    x: number;
    y: number;
  };
  routeSteps: string[];
}

export const DINING_LOCATIONS: DiningLocation[] = [
  {
    id: 'dining-001',
    sceneLocation: '3号餐厅-老上海生煎房',
    area: '3号餐厅',
    venue: '老上海生煎房',
    fullName: '3号餐厅 老上海生煎房',
    floor: '一层西侧',
    zone: 'C区',
    walkingMinutes: 6,
    crowdHint: '午高峰排队约 5 分钟',
    navigationTip: '到 3 号餐厅后往西侧小吃档口走。',
    mapPoint: { x: 69, y: 40 },
    routeSteps: ['从当前办公楼东门出发', '沿主通道向南走到 3 号餐厅', '进门后右转，走到西侧小吃档口'],
  },
  {
    id: 'dining-002',
    sceneLocation: '园区B座负一楼-遇见轻食沙拉',
    area: '园区B座负一楼',
    venue: '遇见轻食沙拉',
    fullName: '园区B座负一楼 遇见轻食沙拉',
    floor: 'B1',
    zone: 'B座',
    walkingMinutes: 8,
    crowdHint: '12:10 后人会变多',
    navigationTip: 'B座电梯到 B1，出电梯左手边。',
    mapPoint: { x: 38, y: 66 },
    routeSteps: ['从办公区连廊进入 B 座', '乘电梯到负一楼', '出电梯左转，看到轻食档口'],
  },
  {
    id: 'dining-003',
    sceneLocation: '2号食堂-兰州正宗牛肉面',
    area: '2号食堂',
    venue: '兰州正宗牛肉面',
    fullName: '2号食堂 兰州正宗牛肉面',
    floor: '二层北侧',
    zone: 'B区',
    walkingMinutes: 7,
    crowdHint: '翻台快，适合赶时间',
    navigationTip: '上二层后沿北侧档口直走。',
    mapPoint: { x: 55, y: 28 },
    routeSteps: ['从办公楼中庭下楼', '穿过北侧连廊到 2 号食堂', '上二层后沿北侧档口直走'],
  },
  {
    id: 'dining-004',
    sceneLocation: '附近商圈-绿茶餐厅',
    area: '附近商圈',
    venue: '绿茶餐厅',
    fullName: '附近商圈 绿茶餐厅',
    floor: '商圈二层',
    zone: '园区外',
    walkingMinutes: 12,
    crowdHint: '建议提前 5 分钟出发',
    navigationTip: '从园区南门出去，过天桥后上二层。',
    mapPoint: { x: 80, y: 72 },
    routeSteps: ['从园区南门出发', '过天桥到附近商圈', '上二层后向中庭方向走'],
  },
  {
    id: 'dining-005',
    sceneLocation: '1号食堂-港式烧腊小站',
    area: '1号食堂',
    venue: '港式烧腊小站',
    fullName: '1号食堂 港式烧腊小站',
    floor: '一层东侧',
    zone: 'A区',
    walkingMinutes: 5,
    crowdHint: '12:00 前比较好排',
    navigationTip: '进 1 号食堂后沿东侧窗口走。',
    mapPoint: { x: 25, y: 35 },
    routeSteps: ['从办公楼正门出发', '向东走到 1 号食堂', '进门后沿东侧窗口直走'],
  },
  {
    id: 'dining-006',
    sceneLocation: '3号食堂-川渝麻辣香锅',
    area: '3号食堂',
    venue: '川渝麻辣香锅',
    fullName: '3号食堂 川渝麻辣香锅',
    floor: '一层中区',
    zone: 'C区',
    walkingMinutes: 6,
    crowdHint: '选菜区容易排队',
    navigationTip: '3 号食堂进门后走到中区热菜档。',
    mapPoint: { x: 64, y: 52 },
    routeSteps: ['沿主通道到 3 号食堂', '从中门进入', '走到中区热菜档口'],
  },
  {
    id: 'dining-007',
    sceneLocation: '园区A座一层-星巴克烘焙坊',
    area: '园区A座一层',
    venue: '星巴克烘焙坊',
    fullName: '园区A座一层 星巴克烘焙坊',
    floor: '一层大堂',
    zone: 'A座',
    walkingMinutes: 4,
    crowdHint: '取餐口在右侧',
    navigationTip: '从 A 座大堂进入，靠近南侧玻璃门。',
    mapPoint: { x: 30, y: 62 },
    routeSteps: ['从当前办公区进入 A 座大堂', '沿大堂向南侧玻璃门走', '到咖啡取餐口碰头'],
  },
  {
    id: 'dining-008',
    sceneLocation: '附近商圈-达美乐披萨',
    area: '附近商圈',
    venue: '达美乐披萨',
    fullName: '附近商圈 达美乐披萨',
    floor: '商圈一层',
    zone: '园区外',
    walkingMinutes: 10,
    crowdHint: '门店座位较少',
    navigationTip: '从园区南门出去，沿商圈外侧步道走。',
    mapPoint: { x: 84, y: 58 },
    routeSteps: ['从园区南门出发', '沿商圈外侧步道向东走', '到一层披萨门店碰头'],
  },
  {
    id: 'dining-009',
    sceneLocation: '1号食堂-大众称菜区',
    area: '1号食堂',
    venue: '大众称菜区',
    fullName: '1号食堂 大众称菜区',
    floor: '一层中区',
    zone: 'A区',
    walkingMinutes: 5,
    crowdHint: '称菜区动线快',
    navigationTip: '从 1 号食堂中门进入，看到称重台就是。',
    mapPoint: { x: 27, y: 45 },
    routeSteps: ['从办公楼正门出发', '向东走到 1 号食堂', '从中门进入后走到称重台'],
  },
  {
    id: 'dining-010',
    sceneLocation: '2号餐厅-创意湘菜馆',
    area: '2号餐厅',
    venue: '创意湘菜馆',
    fullName: '2号餐厅 创意湘菜馆',
    floor: '二层南侧',
    zone: 'B区',
    walkingMinutes: 7,
    crowdHint: '适合 4-6 人拼桌',
    navigationTip: '到 2 号餐厅二层后，往南侧包间区方向走。',
    mapPoint: { x: 58, y: 73 },
    routeSteps: ['从办公楼中庭下楼', '穿过连廊到 2 号餐厅', '上二层后往南侧包间区走'],
  },
];

export const findDiningLocationBySceneLocation = (sceneLocation?: string) => {
  if (!sceneLocation) return DINING_LOCATIONS[0];
  const normalized = sceneLocation.replace(/\s+/g, '');
  return DINING_LOCATIONS.find((item) => (
    item.sceneLocation.replace(/\s+/g, '') === normalized
    || item.fullName.replace(/\s+/g, '') === normalized.replace('-', '')
  )) || DINING_LOCATIONS[0];
};
