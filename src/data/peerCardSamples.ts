/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CardData } from '../types';
import { buildWelcomeDayOneCard } from './dailyCardSamples';

export interface PeerInterestTagSeed {
  id: string;
  label: string;
  emoji: string;
  category: string;
}

export interface PeerCardSample {
  cardId: string;
  templateId: string;
  pushDay: number;
  totalPeers: number;
  jobCategory: string;
  department: string;
  nickname: string;
  interests: string[];
  targetUserId: string;
}

export const PEER_INTEREST_TAGS: PeerInterestTagSeed[] = [
  { id: 'tag-livehouse', label: 'Livehouse', emoji: '🎵', category: '娱乐' },
  { id: 'tag-cat-dog', label: '猫狗双全', emoji: '🐱', category: '生活' },
  { id: 'tag-tech', label: '技术发烧友', emoji: '💻', category: '工作' },
  { id: 'tag-coffee', label: '靠咖啡续命', emoji: '☕', category: '生活' },
  { id: 'tag-photo', label: '日常记录狂', emoji: '📷', category: '生活' },
  { id: 'tag-foodie', label: '干饭人', emoji: '🍜', category: '生活' },
  { id: 'tag-board-game', label: '硬核桌游咖', emoji: '🎲', category: '娱乐' },
  { id: 'tag-mic', label: '麦霸', emoji: '🎤', category: '娱乐' },
  { id: 'tag-outdoor', label: '户外运动', emoji: '🏃', category: '运动' },
  { id: 'tag-climbing', label: '周末攀岩狂', emoji: '🧗', category: '运动' },
  { id: 'tag-game', label: '游戏宅', emoji: '🎮', category: '娱乐' },
  { id: 'tag-nap', label: '特长是午睡', emoji: '😴', category: '生活' },
];

export const PEER_CARD_SAMPLES: PeerCardSample[] = [
  {
    cardId: 'CARD_PEER_001',
    templateId: 'peer_card_v1',
    pushDay: 1,
    totalPeers: 3,
    jobCategory: '运营类',
    department: '数据组',
    nickname: '小张',
    interests: ['🎵Livehouse', '🐱猫狗双全'],
    targetUserId: 'user_2026_001',
  },
];

const cleanInterest = (interest: string) => interest.replace(/^[^\p{L}\p{N}#]+/u, '');

const avatarFromName = (name: string) => {
  const chars = Array.from(name);
  return chars[chars.length - 1] || '友';
};

export const buildPeerCardsFromSamples = (samples: PeerCardSample[] = PEER_CARD_SAMPLES): CardData[] => (
  samples.map((sample, index) => {
    const [firstInterest, secondInterest] = sample.interests;
    const firstTrait = cleanInterest(firstInterest);
    const secondTrait = cleanInterest(secondInterest);

    return {
      id: sample.cardId,
      type: 'peer',
      status: 'pending',
      badge: '同期伙伴',
      content: `今天，有 ${sample.totalPeers} 位和你同周入职的${sample.jobCategory}同事在公司里。其中来自${sample.department}的${sample.nickname}喜欢 ${firstInterest} 和 ${secondInterest}。`,
      tags: [firstTrait, secondTrait, sample.jobCategory, sample.department],
      primaryBtnText: '打个招呼',
      secondaryBtnText: '先不了',
      prefilledMsg: `你好，我也是这周入职的。看到你也喜欢 ${firstTrait}，想认识一下，找时间一起聊聊呀！`,
      actionToast: '发送成功，已为你唤起钉钉单聊',
      peerInfo: {
        name: sample.nickname,
        avatarEmoji: avatarFromName(sample.nickname),
        department: sample.department,
        traits: [firstTrait, secondTrait],
      },
    };
  })
);

export const DEFAULT_SCENE_CARD: CardData = {
  id: 'card-scene-lunch-001',
  type: 'scene',
  status: 'pending',
  badge: '午餐搭子',
  content: '今天 中午 12:15，有 4 位同期同事约在 3号餐厅「老上海生煎房」拼桌。还有 2 个名额，要加入吗？',
  primaryBtnText: '我也去',
  secondaryBtnText: '先不了',
  actionToast: '加入成功，已为你自动新建钉钉群组「0528 生煎房·和·拍」',
  sceneInfo: {
    time: '今日 12:15',
    location: '3号餐厅-老上海生煎房',
    activityName: '生煎午餐会',
    totalSlots: 6,
    joinedCount: 4,
  },
};

export const DEFAULT_INFO_CARD: CardData = {
  id: 'card-info-sharing-001',
  type: 'info',
  status: 'pending',
  badge: '部门动态',
  content: '【新青年分享】运营中心下周四 14:00 自主分享会，主题是「短视频引流与私域玩法」。欢迎旁听。',
  primaryBtnText: '加入日历',
  secondaryBtnText: '先不了',
  actionToast: '已加到你的钉钉日历',
  infoDetails: {
    scope: '运营中心',
    time: '下周四 14:00',
    theme: '短视频引流与私域玩法',
    type: 'sharing',
  },
};

export const createDefaultCardPresets = (): CardData[] => [
  buildWelcomeDayOneCard(),
  ...buildPeerCardsFromSamples(),
  { ...DEFAULT_SCENE_CARD, sceneInfo: { ...DEFAULT_SCENE_CARD.sceneInfo! } },
  { ...DEFAULT_INFO_CARD, infoDetails: { ...DEFAULT_INFO_CARD.infoDetails! } },
];
