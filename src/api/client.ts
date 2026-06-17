import type { CardData } from '../types';
import type { PeerCardSample, PeerInterestTagSeed } from '../data/peerCardSamples';
import type { DiningLocation } from '../data/diningLocations';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error?: {
    message: string;
  };
}

export interface CurrentUser {
  id: string;
  name: string;
  department: string;
  cohort: string;
  onboardingDays: number;
  hasCompletedOnboarding: boolean;
  roles: string[];
}

export interface HelpQuestionPayload {
  title?: string;
  content: string;
  leaning: 'life' | 'work' | 'uncertain';
  isAnonymous?: boolean;
  imageUrl?: string;
}

export interface HelpAnswerPayload {
  content: string;
  isAnonymous: boolean;
}

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  date: string;
  startsAt: string;
  endsAt: string;
  sourceCardId?: string;
  sourceLabel: string;
  dingtalkCalendarEventId?: string;
  syncStatus: 'pending' | 'synced' | 'failed';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });
  const envelope = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !envelope.success) {
    throw new Error(envelope.error?.message || `API request failed: ${response.status}`);
  }

  return envelope.data;
}

export const apiClient = {
  loginWithDingTalk(authCode: string) {
    return request<{
      accessToken: string;
      tokenType: string;
      expiresIn: number;
      user: CurrentUser;
    }>('/auth/dingtalk/login', {
      method: 'POST',
      body: JSON.stringify({ authCode }),
    });
  },

  getMe() {
    return request<CurrentUser>('/me');
  },

  getTodayCards(params?: { onboardingDays?: number; frequency?: 'daily' | 'twice-weekly' | 'pause-7-days'; interestTags?: string[]; emotion?: string | null }) {
    const search = new URLSearchParams();
    if (params?.onboardingDays) search.set('onboardingDays', String(params.onboardingDays));
    if (params?.frequency) search.set('frequency', params.frequency);
    params?.interestTags?.forEach((tag) => search.append('interestTags', tag));
    if (params?.emotion) search.set('emotion', params.emotion);

    return request<{
      date: string;
      cards: CardData[];
      policy?: {
        active: boolean;
        reason: string;
        cadence: string;
        nextPushHint: string;
      };
      weights?: {
        info: number;
        peer: number;
        scene: number;
      };
    }>(`/cards/today${search.toString() ? `?${search.toString()}` : ''}`);
  },

  getPeerCardSamples() {
    return request<{
      templateId: string;
      tags: PeerInterestTagSeed[];
      items: PeerCardSample[];
    }>('/peer-card-samples');
  },

  actCard(cardId: string, payload?: { message?: string }) {
    return request<{
      card: CardData;
      action: string;
      message: string;
    }>(`/cards/${cardId}/act`, {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    });
  },

  dismissCard(cardId: string) {
    return request<{
      card: CardData;
      message: string;
    }>(`/cards/${cardId}/dismiss`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  getCalendarEvents(params?: { month?: string }) {
    const search = new URLSearchParams();
    if (params?.month) search.set('month', params.month);

    return request<{
      month: string;
      items: CalendarEvent[];
    }>(`/calendar/events${search.toString() ? `?${search.toString()}` : ''}`);
  },

  getDiningLocations() {
    return request<{
      items: DiningLocation[];
    }>('/dining-locations');
  },

  lookupDiningLocation(location: string) {
    const search = new URLSearchParams({ location });
    return request<DiningLocation>(`/dining-locations/lookup?${search.toString()}`);
  },

  getHelpQuestions(params?: { scope?: 'all' | 'mine' | 'to-answer'; keyword?: string; page?: number; pageSize?: number; onboardingDays?: number; interestTags?: string[] }) {
    const search = new URLSearchParams();
    if (params?.scope) search.set('scope', params.scope);
    if (params?.keyword) search.set('keyword', params.keyword);
    if (params?.page) search.set('page', String(params.page));
    if (params?.pageSize) search.set('pageSize', String(params.pageSize));
    if (params?.onboardingDays) search.set('onboardingDays', String(params.onboardingDays));
    params?.interestTags?.forEach((tag) => search.append('interestTags', tag));

    return request<{
      items: any[];
      total: number;
      page: number;
      pageSize: number;
    }>(`/help/questions${search.toString() ? `?${search.toString()}` : ''}`);
  },

  createHelpQuestion(payload: HelpQuestionPayload) {
    return request<any>('/help/questions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  createHelpAnswer(questionId: string, payload: HelpAnswerPayload) {
    return request<{
      question: any;
      answer: any;
    }>(`/help/questions/${questionId}/answers`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
