/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CardType = 'peer' | 'scene' | 'info';

export type CardStatus = 'pending' | 'shown' | 'acted' | 'dismissed';

export type EmotionType = 'green' | 'yellow' | 'orange' | 'blue' | 'gray';

export interface EmotionItem {
  type: EmotionType;
  label: string;
  desc: string;
  color: string;
  bgClass: string;
  emoji: string;
}

export interface CardData {
  id: string;
  type: CardType;
  status: CardStatus;
  badge: string;
  content: string;
  tags?: string[];
  primaryBtnText: string;
  secondaryBtnText: string;
  prefilledMsg?: string;
  actionToast?: string;
  isFull?: boolean;
  /** 用户曾退出拼桌，再次点击「我也去」时演示满员态 */
  sceneRejoinBlocked?: boolean;
  isQuietCompanion?: boolean;
  // Metadata for different card types
  peerInfo?: {
    name: string;
    avatarEmoji: string;
    department: string;
    traits: string[];
  };
  sceneInfo?: {
    time: string;
    location: string;
    activityName: string;
    totalSlots: number;
    joinedCount: number;
  };
  infoDetails?: {
    scope: string;
    time: string;
    theme: string;
    type: string; // 'meeting' | 'sharing' | 'activity'
  };
  welcomeCard?: {
    title: string;
    body: string;
    privacyTitle: string;
    privacyBody: string;
  };
}

export const isWelcomeDayOneCard = (card: Pick<CardData, 'id' | 'welcomeCard'>) =>
  card.id === 'daily-welcome-001' || Boolean(card.welcomeCard);

export interface ConnectedPeer {
  id: string;
  name: string;
  avatarEmoji: string;
  department: string;
  traits: string[];
  connectedAtDay: number;
}

export interface ChatMessage {
  id: string;
  sender: 'self' | 'peer';
  text: string;
  time: string;
}
