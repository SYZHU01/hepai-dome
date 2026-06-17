import type { CardData, CardType } from '../types';

export interface DailyCardSample {
  id: string;
  type: CardType;
  weightGroup: CardType;
  badge: string;
  content: string;
  primaryBtnText: string;
  secondaryBtnText: string;
  prefilledMsg?: string;
  actionToast?: string;
  tags?: string[];
  peerInfo?: CardData['peerInfo'];
  sceneInfo?: CardData['sceneInfo'];
  infoDetails?: CardData['infoDetails'];
  welcomeCard?: CardData['welcomeCard'];
}

export const WELCOME_DAY_ONE_SAMPLE: DailyCardSample = {
  id: 'daily-welcome-001',
  type: 'info',
  weightGroup: 'info',
  badge: '入职欢迎',
  content: '欢迎加入！和·拍互助社区已准备就绪',
  primaryBtnText: '我知道了',
  secondaryBtnText: '稍后再看',
  actionToast: '欢迎加入和·拍互助社区',
  welcomeCard: {
    title: '欢迎加入！和·拍互助社区已准备就绪',
    body: '未来 90 天，系统每日会更新一张专属卡片，带您解锁一位同期同事或一场线下交流局，协助您平稳度过入职期。',
    privacyTitle: '个人隐私保护：',
    privacyBody:
      '您的互动明细与情绪状态全程仅对自己可见。和·拍坚持克制陪伴原则，绝不干涉个人决策，只为您提供安全、无压力的连接机会。',
  },
};

export interface DailyCardWeights {
  info: number;
  peer: number;
  scene: number;
}

export interface DailyCardBehaviorState {
  consecutivePeerSkips: number;
  consecutiveSceneActs: number;
  consecutiveIgnoredDays: number;
  noInteractionDays: number;
  lastActionAt?: string;
  lastWeightRecomputedAt?: string;
}

export interface DailyCardDecisionInput {
  onboardingDays: number;
  frequency: 'daily' | 'twice-weekly' | 'pause-7-days';
  behavior: DailyCardBehaviorState;
  interestTags?: string[];
  emotion?: string | null;
  now?: Date;
}

export interface DailyCardDecision {
  cards: CardData[];
  weights: DailyCardWeights;
  policy: {
    active: boolean;
    reason: string;
    cadence: 'weekday-cycle' | 'weekend-silent' | 'quiet-peer' | 'paused' | 'memoir-preview' | 'stopped' | 'emotion-silent';
    nextPushHint: string;
  };
}

export const DAILY_CARD_SAMPLES: DailyCardSample[] = [
  {
    id: 'daily-peer-001',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 3 位和你同周入职的运营类同事在公司里。其中来自数据组的小张喜欢 🎵Livehouse 和 🐱猫狗双全。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢 Livehouse，想认识一下，找时间一起聊聊呀！',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['Livehouse', '猫狗双全', '运营类', '数据组'],
    peerInfo: { name: '小张', avatarEmoji: '张', department: '数据组', traits: ['Livehouse', '猫狗双全'] },
  },
  {
    id: 'daily-peer-002',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 5 位和你同周入职的研发类同事在公司里。其中来自前端架构组的宇航喜欢 💻技术发烧友 和 ☕靠咖啡续命。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢技术发烧友，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['技术发烧友', '靠咖啡续命', '研发类', '前端架构组'],
    peerInfo: { name: '宇航', avatarEmoji: '航', department: '前端架构组', traits: ['技术发烧友', '靠咖啡续命'] },
  },
  {
    id: 'daily-peer-003',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 2 位和你同周入职的设计类同事在公司里。其中来自品牌视觉组的悦悦喜欢 📷日常记录狂 和 🍜干饭人。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢日常记录，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['日常记录狂', '干饭人', '设计类', '品牌视觉组'],
    peerInfo: { name: '悦悦', avatarEmoji: '悦', department: '品牌视觉组', traits: ['日常记录狂', '干饭人'] },
  },
  {
    id: 'daily-peer-004',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 4 位和你同周入职的产品类同事在公司里。其中来自商业化团队的 Kevin 喜欢 🎲硬核桌游咖 和 🎤麦霸。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢桌游，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['硬核桌游咖', '麦霸', '产品类', '商业化团队'],
    peerInfo: { name: 'Kevin', avatarEmoji: 'K', department: '商业化团队', traits: ['硬核桌游咖', '麦霸'] },
  },
  {
    id: 'daily-peer-005',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 6 位和你同周入职的职能类同事在公司里。其中来自 HRBP 组的晓琳喜欢 🏃户外运动 和 🧗周末攀岩狂。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢户外运动，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['户外运动', '周末攀岩狂', '职能类', 'HRBP组'],
    peerInfo: { name: '晓琳', avatarEmoji: '琳', department: 'HRBP组', traits: ['户外运动', '周末攀岩狂'] },
  },
  {
    id: 'daily-peer-006',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 5 位和你同周入职的研发类同事在公司里。其中来自后端业务组的志强喜欢 🎮游戏宅 和 😴特长是午睡。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢游戏，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['游戏宅', '特长是午睡', '研发类', '后端业务组'],
    peerInfo: { name: '志强', avatarEmoji: '强', department: '后端业务组', traits: ['游戏宅', '特长是午睡'] },
  },
  {
    id: 'daily-peer-007',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 3 位和你同周入职的市场类同事在公司里。其中来自增长营销组的阿南喜欢 🎤麦霸 和 🍜干饭人。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢唱歌，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['麦霸', '干饭人', '市场类', '增长营销组'],
    peerInfo: { name: '阿南', avatarEmoji: '南', department: '增长营销组', traits: ['麦霸', '干饭人'] },
  },
  {
    id: 'daily-peer-008',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 4 位和你同周入职的运营类同事在公司里。其中来自用户运营组的佳琪喜欢 🐱猫狗双全 和 📷日常记录狂。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢猫狗和记录生活，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['猫狗双全', '日常记录狂', '运营类', '用户运营组'],
    peerInfo: { name: '佳琪', avatarEmoji: '琪', department: '用户运营组', traits: ['猫狗双全', '日常记录狂'] },
  },
  {
    id: 'daily-peer-009',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 2 位和你同周入职的产品类同事在公司里。其中来自用户体验组的伟杰喜欢 🎲硬核桌游咖 和 ☕靠咖啡续命。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢桌游和咖啡，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['硬核桌游咖', '靠咖啡续命', '产品类', '用户体验组'],
    peerInfo: { name: '伟杰', avatarEmoji: '杰', department: '用户体验组', traits: ['硬核桌游咖', '靠咖啡续命'] },
  },
  {
    id: 'daily-peer-010',
    type: 'peer',
    weightGroup: 'peer',
    badge: '同期伙伴',
    content: '今天，有 3 位和你同周入职的设计类同事在公司里。其中来自交互设计组的子涵喜欢 🎵Livehouse 和 🏃户外运动。',
    primaryBtnText: '打个招呼',
    secondaryBtnText: '先不了',
    prefilledMsg: '你好，我也是这周入职的。看到你也喜欢 Livehouse 和户外，想认识一下。',
    actionToast: '发送成功，已为你唤起钉钉单聊',
    tags: ['Livehouse', '户外运动', '设计类', '交互设计组'],
    peerInfo: { name: '子涵', avatarEmoji: '涵', department: '交互设计组', traits: ['Livehouse', '户外运动'] },
  },
  {
    id: 'daily-scene-001',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:15，有 4 位同期同事在 3号餐厅「老上海生煎房」拼桌。还有 2 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「0528 生煎房·和·拍」',
    sceneInfo: { time: '今日 12:15', location: '3号餐厅-老上海生煎房', activityName: '生煎午餐会', totalSlots: 6, joinedCount: 4 },
  },
  {
    id: 'daily-scene-002',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:00，有 3 位同期同事在园区B座负一楼「遇见轻食沙拉」拼桌。还有 1 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「轻食午餐·和·拍」',
    sceneInfo: { time: '今日 12:00', location: '园区B座负一楼-遇见轻食沙拉', activityName: '轻食午餐', totalSlots: 4, joinedCount: 3 },
  },
  {
    id: 'daily-scene-003',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 11:50，有 2 位同期同事在 2号食堂「兰州正宗牛肉面」拼桌。还有 2 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「牛肉面午餐·和·拍」',
    sceneInfo: { time: '今日 11:50', location: '2号食堂-兰州正宗牛肉面', activityName: '牛肉面午餐', totalSlots: 4, joinedCount: 2 },
  },
  {
    id: 'daily-scene-004',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:20，有 4 位同期同事在附近商圈「绿茶餐厅」拼桌。还有 2 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「绿茶午餐·和·拍」',
    sceneInfo: { time: '今日 12:20', location: '附近商圈-绿茶餐厅', activityName: '绿茶午餐', totalSlots: 6, joinedCount: 4 },
  },
  {
    id: 'daily-scene-005',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:10，有 5 位同期同事在 1号食堂「港式烧腊小站」拼桌。还有 1 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「烧腊午餐·和·拍」',
    sceneInfo: { time: '今日 12:10', location: '1号食堂-港式烧腊小站', activityName: '烧腊午餐', totalSlots: 6, joinedCount: 5 },
  },
  {
    id: 'daily-scene-006',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:30，有 3 位同期同事在 3号食堂「川渝麻辣香锅」拼桌。还有 1 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「香锅午餐·和·拍」',
    sceneInfo: { time: '今日 12:30', location: '3号食堂-川渝麻辣香锅', activityName: '香锅午餐', totalSlots: 4, joinedCount: 3 },
  },
  {
    id: 'daily-scene-007',
    type: 'scene',
    weightGroup: 'scene',
    badge: '咖啡搭子',
    content: '今天中午 12:00，有 2 位同期同事在园区A座一层「星巴克烘焙坊」拼桌。还有 2 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「咖啡午间·和·拍」',
    sceneInfo: { time: '今日 12:00', location: '园区A座一层-星巴克烘焙坊', activityName: '咖啡午间', totalSlots: 4, joinedCount: 2 },
  },
  {
    id: 'daily-scene-008',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:15，有 4 位同期同事在附近商圈「达美乐披萨」拼桌。还有 2 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「披萨午餐·和·拍」',
    sceneInfo: { time: '今日 12:15', location: '附近商圈-达美乐披萨', activityName: '披萨午餐', totalSlots: 6, joinedCount: 4 },
  },
  {
    id: 'daily-scene-009',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 11:45，有 3 位同期同事在 1号食堂「大众称菜区」拼桌。还有 1 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「称菜午餐·和·拍」',
    sceneInfo: { time: '今日 11:45', location: '1号食堂-大众称菜区', activityName: '称菜午餐', totalSlots: 4, joinedCount: 3 },
  },
  {
    id: 'daily-scene-010',
    type: 'scene',
    weightGroup: 'scene',
    badge: '午餐搭子',
    content: '今天中午 12:30，有 5 位同期同事在 2号餐厅「创意湘菜馆」拼桌。还有 1 个名额，要加入吗？',
    primaryBtnText: '我也去',
    secondaryBtnText: '先不了',
    actionToast: '加入成功，已为你自动新建钉钉群组「湘菜午餐·和·拍」',
    sceneInfo: { time: '今日 12:30', location: '2号餐厅-创意湘菜馆', activityName: '湘菜午餐', totalSlots: 6, joinedCount: 5 },
  },
  {
    id: 'daily-info-001',
    type: 'info',
    weightGroup: 'info',
    badge: '设计分享',
    content: '设计中心周五 14:00 分享会，主题是「AIGC 在视觉中的应用」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '设计中心', time: '周五 14:00', theme: 'AIGC 在视觉中的应用', type: 'sharing' },
  },
  {
    id: 'daily-info-002',
    type: 'info',
    weightGroup: 'info',
    badge: '部门动态',
    content: 'HR 团队明天 15:00 线上会议，主题是「五险一金及报销流程」。干货满满，推荐新人参加。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: 'HR团队', time: '明天 15:00', theme: '五险一金及报销流程', type: 'meeting' },
  },
  {
    id: 'daily-info-003',
    type: 'info',
    weightGroup: 'info',
    badge: '产品沙龙',
    content: '商业化组周四 15:30 研讨会，主题是「Q3 营收增长策略复盘」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '商业化组', time: '周四 15:30', theme: 'Q3 营收增长策略复盘', type: 'sharing' },
  },
  {
    id: 'daily-info-004',
    type: 'info',
    weightGroup: 'info',
    badge: '技术公开课',
    content: '前端架构组周三晚上技术分享，主题是「Vue3 性能优化实战」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '前端架构组', time: '周三晚上', theme: 'Vue3 性能优化实战', type: 'sharing' },
  },
  {
    id: 'daily-info-005',
    type: 'info',
    weightGroup: 'info',
    badge: '市场洞察',
    content: '战略部周五上午分享会，主题是「2026 行业下半场趋势研判」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '战略部', time: '周五上午', theme: '2026 行业下半场趋势研判', type: 'sharing' },
  },
  {
    id: 'daily-info-006',
    type: 'info',
    weightGroup: 'info',
    badge: '运营复盘',
    content: '用户增长组周一 10:00 月度会议，主题是「双十一大促用户留存分析」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '用户增长组', time: '周一 10:00', theme: '双十一大促用户留存分析', type: 'meeting' },
  },
  {
    id: 'daily-info-007',
    type: 'info',
    weightGroup: 'info',
    badge: '敏捷培训',
    content: '研发中心周四下午公开课，主题是「Scrum 敏捷开发入门与实战」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '研发中心', time: '周四下午', theme: 'Scrum 敏捷开发入门与实战', type: 'sharing' },
  },
  {
    id: 'daily-info-008',
    type: 'info',
    weightGroup: 'info',
    badge: '安全宣导',
    content: 'IT 支持组今天 16:00 线上宣讲，主题是「办公网络与数据资产安全」。新员工必修课，请准时参加。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: 'IT支持组', time: '今天 16:00', theme: '办公网络与数据资产安全', type: 'meeting' },
  },
  {
    id: 'daily-info-009',
    type: 'info',
    weightGroup: 'info',
    badge: '文化讲座',
    content: '企业文化部下周二下午茶时间讲座，主题是「我们的十年：公司发展史」。提供茶点，欢迎来听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '企业文化部', time: '下周二下午茶时间', theme: '我们的十年：公司发展史', type: 'sharing' },
  },
  {
    id: 'daily-info-010',
    type: 'info',
    weightGroup: 'info',
    badge: '法务科普',
    content: '法务合规组周三 14:00 讲座，主题是「常见开源协议与商业合规避坑」。或许对你有帮助，欢迎旁听。',
    primaryBtnText: '加入日历',
    secondaryBtnText: '先不了',
    actionToast: '已加到你的钉钉日历',
    infoDetails: { scope: '法务合规组', time: '周三 14:00', theme: '常见开源协议与商业合规避坑', type: 'sharing' },
  },
];

export const MEMOIR_PREVIEW_CARD: DailyCardSample = {
  id: 'daily-memoir-preview-083',
  type: 'info',
  weightGroup: 'info',
  badge: '时光画卷',
  content: '入职第 83 天起，和·拍会为你准备 90 天时光画卷预览。你可以先看看将被收入的相遇片段。',
  primaryBtnText: '去看看',
  secondaryBtnText: '先不了',
  actionToast: '已打开 90 天时光画卷预览',
  infoDetails: { scope: '和·拍', time: 'D83-D89', theme: '90 天时光画卷预览', type: 'activity' },
};

const BASE_WEIGHTS: DailyCardWeights = {
  info: 40,
  peer: 35,
  scene: 25,
};

const normalizeWeights = (weights: DailyCardWeights): DailyCardWeights => {
  const safe = {
    info: Math.max(weights.info, 5),
    peer: Math.max(weights.peer, 5),
    scene: Math.max(weights.scene, 5),
  };
  const total = safe.info + safe.peer + safe.scene;
  return {
    info: Math.round((safe.info / total) * 100),
    peer: Math.round((safe.peer / total) * 100),
    scene: Math.max(0, 100 - Math.round((safe.info / total) * 100) - Math.round((safe.peer / total) * 100)),
  };
};

export const calculateDailyCardWeights = (behavior: DailyCardBehaviorState): DailyCardWeights => {
  const next = { ...BASE_WEIGHTS };
  if (behavior.consecutivePeerSkips >= 3) {
    next.peer -= 10;
    next.info += 10;
  }
  if (behavior.consecutiveSceneActs >= 3) {
    next.scene += 15;
  }
  return normalizeWeights(next);
};

const pickType = (weights: DailyCardWeights, seed: number): CardType => {
  const value = seed % 100;
  if (value < weights.info) return 'info';
  if (value < weights.info + weights.peer) return 'peer';
  return 'scene';
};

export const WEEKLY_CARD_SCHEDULE: Array<{ day: number; label: string; type: CardType | null; description: string }> = [
  { day: 1, label: '周一', type: 'info', description: '欢迎卡' },
  { day: 2, label: '周二', type: 'peer', description: '同期卡' },
  { day: 3, label: '周三', type: 'scene', description: '场景卡' },
  { day: 4, label: '周四', type: 'info', description: 'HR信息卡' },
  { day: 5, label: '周五', type: 'scene', description: '场景卡' },
  { day: 6, label: '周六', type: null, description: '系统静音' },
  { day: 0, label: '周日', type: null, description: '系统静音' },
];

const getCycleDay = (onboardingDays: number) => {
  const cycleDay = ((Math.max(onboardingDays, 1) - 1) % 7) + 1;
  return cycleDay === 7 ? 0 : cycleDay;
};

const getScheduledType = (onboardingDays: number) => (
  WEEKLY_CARD_SCHEDULE.find((item) => item.day === getCycleDay(onboardingDays))?.type ?? null
);

const getNextWeekdayHint = (onboardingDays: number) => {
  const day = getCycleDay(onboardingDays);
  if (day === 6) return '周一恢复信息卡';
  if (day === 0) return '明天恢复信息卡';
  return '明天按周期继续推送';
};

const normalizeInterest = (value: string) => (
  value
    .replace(/[^\p{L}\p{N}#]+/gu, '')
    .toLowerCase()
);

const isSameInterest = (left: string, right: string) => {
  const normalizedLeft = normalizeInterest(left);
  const normalizedRight = normalizeInterest(right);
  if (!normalizedLeft || !normalizedRight) return false;
  return normalizedLeft.includes(normalizedRight) || normalizedRight.includes(normalizedLeft);
};

const getInterestMatchCount = (sample: DailyCardSample, interestTags: string[]) => {
  if (sample.type !== 'peer') return 0;
  const sampleTags = [
    ...(sample.tags || []),
    ...(sample.peerInfo?.traits || []),
  ];

  return interestTags.reduce((total, interest) => (
    total + (sampleTags.some((tag) => isSameInterest(tag, interest)) ? 1 : 0)
  ), 0);
};

const pickPeerSampleByInterest = (pool: DailyCardSample[], interestTags: string[], seed: number) => {
  const ranked = pool
    .map((sample, index) => ({
      sample,
      index,
      matchCount: getInterestMatchCount(sample, interestTags),
    }))
    .filter((item) => item.matchCount > 0)
    .sort((a, b) => (
      b.matchCount - a.matchCount
      || ((a.index + seed) % pool.length) - ((b.index + seed) % pool.length)
    ));

  return ranked[0]?.sample;
};

const buildCardFromSample = (sample: DailyCardSample, seed: number, stableId = false): CardData => ({
  id: stableId ? sample.id : `${sample.id}-${seed}`,
  type: sample.type,
  status: 'pending',
  badge: sample.badge,
  content: sample.content,
  tags: sample.tags ? [...sample.tags] : undefined,
  primaryBtnText: sample.primaryBtnText,
  secondaryBtnText: sample.secondaryBtnText,
  prefilledMsg: sample.prefilledMsg,
  actionToast: sample.actionToast,
  peerInfo: sample.peerInfo ? { ...sample.peerInfo, traits: [...sample.peerInfo.traits] } : undefined,
  sceneInfo: sample.sceneInfo ? { ...sample.sceneInfo } : undefined,
  infoDetails: sample.infoDetails ? { ...sample.infoDetails } : undefined,
  welcomeCard: sample.welcomeCard ? { ...sample.welcomeCard } : undefined,
});

export const buildWelcomeDayOneCard = (): CardData => buildCardFromSample(WELCOME_DAY_ONE_SAMPLE, 1, true);

const emotionLabelMap: Record<string, string> = {
  orange: '有点累',
  blue: '想躲一会儿',
};

const buildQuietPeerCard = (emotion: string, seed: number): CardData => {
  const label = emotionLabelMap[emotion] || '有点累';
  return {
    id: `daily-quiet-peer-${emotion}-${seed}`,
    type: 'peer',
    status: 'shown',
    badge: '同期伙伴',
    content: `一位同样在今天感到「${label}」的研发中心同期，正在默默敲代码。`,
    tags: [label, '匿名同期', '静默陪伴'],
    primaryBtnText: '',
    secondaryBtnText: '',
    isQuietCompanion: true,
    peerInfo: {
      name: '一位同期',
      avatarEmoji: '同',
      department: '研发中心',
      traits: [label],
    },
  };
};

export const getDailyCardDecision = ({
  onboardingDays,
  frequency,
  behavior,
  interestTags = [],
  emotion = null,
  now = new Date(),
}: DailyCardDecisionInput): DailyCardDecision => {
  const weights = calculateDailyCardWeights(behavior);
  const seed = onboardingDays * 17 + now.getDate();

  if (frequency === 'pause-7-days') {
    return {
      cards: [],
      weights,
      policy: { active: false, reason: '用户已暂停 7 天', cadence: 'paused', nextPushHint: '7 天后恢复' },
    };
  }

  const scheduledType = getScheduledType(onboardingDays);
  if (!scheduledType) {
    return {
      cards: [],
      weights,
      policy: { active: false, reason: '周末系统静音', cadence: 'weekend-silent', nextPushHint: getNextWeekdayHint(onboardingDays) },
    };
  }

  if (onboardingDays >= 90) {
    return {
      cards: [],
      weights,
      policy: { active: false, reason: 'D90+ 停止主动推送', cadence: 'stopped', nextPushHint: '可在设置中查看时光画卷' },
    };
  }

  if (onboardingDays >= 83) {
    return {
      cards: [buildCardFromSample(MEMOIR_PREVIEW_CARD, onboardingDays)],
      weights,
      policy: { active: true, reason: 'D83-D89 仅推合影预览卡', cadence: 'memoir-preview', nextPushHint: '明天继续预览' },
    };
  }

  if (emotion === 'gray') {
    return {
      cards: [],
      weights,
      policy: { active: false, reason: '用户选择不想说，今日不推新卡', cadence: 'emotion-silent', nextPushHint: getNextWeekdayHint(onboardingDays) },
    };
  }

  const isLowEmotion = emotion === 'orange' || emotion === 'blue';
  if (isLowEmotion) {
    return {
      cards: [buildQuietPeerCard(emotion, seed)],
      weights,
      policy: { active: true, reason: '低落情绪降级为静默同期卡', cadence: 'quiet-peer', nextPushHint: getNextWeekdayHint(onboardingDays) },
    };
  }

  if (onboardingDays === 1) {
    return {
      cards: [buildWelcomeDayOneCard()],
      weights,
      policy: { active: true, reason: '入职第1天固定推送欢迎卡', cadence: 'weekday-cycle', nextPushHint: getNextWeekdayHint(onboardingDays) },
    };
  }

  if (onboardingDays === 3) {
    const dayThreeSample = DAILY_CARD_SAMPLES.find((sample) => sample.id === 'daily-scene-006');
    if (dayThreeSample) {
      return {
        cards: [buildCardFromSample(dayThreeSample, seed, true)],
        weights,
        policy: { active: true, reason: '入职第3天固定推送午餐搭子场景卡', cadence: 'weekday-cycle', nextPushHint: getNextWeekdayHint(onboardingDays) },
      };
    }
  }

  if (onboardingDays === 4) {
    const dayFourSample = DAILY_CARD_SAMPLES.find((sample) => sample.id === 'daily-info-002');
    if (dayFourSample) {
      return {
        cards: [buildCardFromSample(dayFourSample, seed, true)],
        weights,
        policy: { active: true, reason: '入职第4天固定推送HR信息卡', cadence: 'weekday-cycle', nextPushHint: getNextWeekdayHint(onboardingDays) },
      };
    }
  }

  const selectedType = scheduledType || pickType(weights, seed);
  const pool = DAILY_CARD_SAMPLES.filter((sample) => sample.type === selectedType);
  const interestMatchedPeer = selectedType === 'peer'
    ? pickPeerSampleByInterest(pool, interestTags, seed)
    : undefined;
  const sample = interestMatchedPeer || pool[seed % pool.length] || DAILY_CARD_SAMPLES[0];
  return {
    cards: [buildCardFromSample(sample, seed)],
    weights,
    policy: { active: true, reason: '按入职天数周期推送', cadence: 'weekday-cycle', nextPushHint: getNextWeekdayHint(onboardingDays) },
  };
};

const DEFAULT_CARD_BEHAVIOR: DailyCardBehaviorState = {
  consecutivePeerSkips: 0,
  consecutiveSceneActs: 0,
  consecutiveIgnoredDays: 0,
  noInteractionDays: 0,
};

const FIXED_SCHEDULE_DAYS = new Set([1, 3, 4]);

export const getFixedScheduleCardId = (onboardingDays: number): string | null => {
  if (onboardingDays === 1) return 'daily-welcome-001';
  if (onboardingDays === 3) return 'daily-scene-006';
  if (onboardingDays === 4) return 'daily-info-002';
  return null;
};

const matchesScheduledCard = (card: CardData, scheduled: CardData, onboardingDays: number) => {
  if (card.id === scheduled.id) return true;
  const fixedId = getFixedScheduleCardId(onboardingDays);
  if (!fixedId) return false;
  return card.id === fixedId || card.id.startsWith(`${fixedId}-`);
};

const findPreservedCardForSchedule = (
  cards: CardData[],
  scheduled: CardData,
  onboardingDays: number,
): CardData | undefined => cards.find((card) => matchesScheduledCard(card, scheduled, onboardingDays));

export const mergePreservedCardState = (
  previousCards: CardData[],
  nextCards: CardData[],
): CardData[] => nextCards.map((card) => {
  const previous = previousCards.find((item) => item.id === card.id);
  if (!previous) return card;
  return {
    ...card,
    status: previous.status,
    isFull: previous.isFull ?? card.isFull,
    sceneRejoinBlocked: previous.sceneRejoinBlocked ?? card.sceneRejoinBlocked,
    sceneInfo: previous.sceneInfo ?? card.sceneInfo,
  };
});

export const resolveCardsForOnboardingDay = (
  onboardingDays: number,
  incoming: CardData[],
  options?: Pick<DailyCardDecisionInput, 'frequency' | 'interestTags' | 'emotion'>,
  previousCards?: CardData[],
): CardData[] => {
  if (!FIXED_SCHEDULE_DAYS.has(onboardingDays)) {
    return previousCards?.length
      ? mergePreservedCardState(previousCards, incoming)
      : incoming;
  }

  const decision = getDailyCardDecision({
    onboardingDays,
    frequency: options?.frequency ?? 'daily',
    behavior: DEFAULT_CARD_BEHAVIOR,
    interestTags: options?.interestTags ?? [],
    emotion: options?.emotion ?? null,
  });

  const scheduled = decision.cards[0];
  if (!scheduled) return incoming;

  const statusSource = previousCards ?? incoming;
  const preserved = findPreservedCardForSchedule(statusSource, scheduled, onboardingDays);
  return [{
    ...scheduled,
    status: preserved?.status ?? (scheduled.isQuietCompanion ? 'shown' : 'pending'),
    ...(preserved?.isFull !== undefined ? { isFull: preserved.isFull } : {}),
    ...(preserved?.sceneRejoinBlocked !== undefined ? { sceneRejoinBlocked: preserved.sceneRejoinBlocked } : {}),
    ...(preserved?.sceneInfo ? { sceneInfo: preserved.sceneInfo } : {}),
  }];
};

export const resolveDemoCardsFromDay = (
  onboardingDays: number,
  previousCards: CardData[],
  options?: Pick<DailyCardDecisionInput, 'frequency' | 'interestTags' | 'emotion'>,
): CardData[] => {
  if (getFixedScheduleCardId(onboardingDays)) {
    return resolveCardsForOnboardingDay(onboardingDays, previousCards, options, previousCards);
  }

  const decision = getDailyCardDecision({
    onboardingDays,
    frequency: options?.frequency ?? 'daily',
    behavior: DEFAULT_CARD_BEHAVIOR,
    interestTags: options?.interestTags ?? [],
    emotion: options?.emotion ?? null,
  });

  if (!decision.cards.length) return [];
  return mergePreservedCardState(previousCards, decision.cards);
};
