import type { CardData } from '../src/types';

export interface EnterpriseUser {
  id: string;
  name: string;
  department: string;
  cohort: string;
  onboardingDays: number;
  hasCompletedOnboarding: boolean;
  roles: string[];
}

export interface EnterpriseLoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: EnterpriseUser;
}

export interface EnterpriseServices {
  loginWithDingTalk(authCode: string): Promise<EnterpriseLoginResult>;
  getCurrentUser(userId: string): Promise<EnterpriseUser>;
  getUserOrganization(userId: string): Promise<{
    userId: string;
    departmentPath: string[];
    cohort: string;
  }>;
  sendDingTalkGreeting(params: {
    fromUserId: string;
    toName: string;
    message: string;
    cardId: string;
  }): Promise<{ conversationId: string }>;
  createSceneGroup(params: {
    userId: string;
    card: CardData;
  }): Promise<{ groupId: string; inviteUrl: string }>;
  addCalendarEvent(params: {
    userId: string;
    card: CardData;
  }): Promise<{ eventId: string }>;
  desensitizeImage(imageUrl: string): Promise<{ safeImageUrl: string }>;
  sendNotification(params: {
    userId: string;
    template: 'help_to_answer' | 'help_answered' | 'report_ready' | 'care_card';
    title: string;
    body: string;
  }): Promise<{ messageId: string }>;
}

const devUser: EnterpriseUser = {
  id: 'u-dev-001',
  name: '同期伙伴',
  department: '数据分析部',
  cohort: '2026-Q2-运营中心C批次',
  onboardingDays: 1,
  hasCompletedOnboarding: false,
  roles: ['employee'],
};

export const resetDevUserSession = () => {
  devUser.onboardingDays = 1;
  devUser.hasCompletedOnboarding = false;
};

const buildId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

export const enterpriseServices: EnterpriseServices = {
  async loginWithDingTalk(authCode) {
    if (!authCode.trim()) {
      throw new Error('authCode is required');
    }

    return {
      accessToken: 'dev-access-token',
      tokenType: 'Bearer',
      expiresIn: 7200,
      user: devUser,
    };
  },

  async getCurrentUser() {
    return devUser;
  },

  async getUserOrganization(userId) {
    return {
      userId,
      departmentPath: ['集团', '运营本部', '数据分析部'],
      cohort: devUser.cohort,
    };
  },

  async sendDingTalkGreeting() {
    return {
      conversationId: buildId('dt-chat'),
    };
  },

  async createSceneGroup() {
    return {
      groupId: buildId('dt-group'),
      inviteUrl: 'dingtalk://dingtalkclient/action/open_mini_app?mockSceneGroup=1',
    };
  },

  async addCalendarEvent() {
    return {
      eventId: buildId('dt-calendar'),
    };
  },

  async desensitizeImage(imageUrl) {
    return {
      safeImageUrl: `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}desensitized=1`,
    };
  },

  async sendNotification() {
    return {
      messageId: buildId('dt-notify'),
    };
  },
};
