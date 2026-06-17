/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CalendarDays,
  CheckSquare,
  HelpCircle,
  Mail,
  Menu,
  MessageCircle,
  Monitor,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserPlus,
  Users,
} from 'lucide-react';
import AdminLayout from './components/AdminLayout';
import DingTalkLoginPage from './components/DingTalkLoginPage';
import DingTalkWebShell, { type HepaiPluginId } from './components/DingTalkWebShell';
import BrandLogo from './components/BrandLogo';
import DailyCard from './components/DailyCard';
import EmotionCheckIn from './components/EmotionCheckIn';
import HelpBox, { HELP_INTRO_DISMISSED_KEY } from './components/HelpBox';
import HepaiIcon from './components/HepaiIcon';
import InterestTagsPage, { INTEREST_TAGS } from './components/InterestTagsPage';
import MemoirModule from './components/MemoirModule';
import MessageConfirmSheet from './components/MessageConfirmSheet';
import OnboardingPage from './components/OnboardingPage';
import SceneCancelConfirmSheet from './components/SceneCancelConfirmSheet';
import { apiClient } from './api/client';
import { CardData, ConnectedPeer, EmotionType, isWelcomeDayOneCard } from './types';
import {
  buildWelcomeDayOneCard,
  getFixedScheduleCardId,
  resolveCardsForOnboardingDay,
  resolveDemoCardsFromDay,
} from './data/dailyCardSamples';
import { createDefaultCardPresets } from './data/peerCardSamples';
import {
  buildClientDemoResetUrl,
  ensureCanonicalDemoEntryUrl,
  resolveAppEntryFromUrl,
  shouldForceClientOnboardingGuide,
  stripClientOnboardingGuideParam,
} from './utils/entryUrl';

const initialAppEntry = resolveAppEntryFromUrl();
const isDemoClientEntry = initialAppEntry.mode === 'client';

const WELCOME_SEEN_KEY = 'hepai-welcome-seen';
const INTEREST_TAGS_SEEN_KEY = 'hepai-interest-tags-seen';
const CLIENT_ONBOARDING_STEP_KEY = 'hepai-client-onboarding-step';
const HEPAI_SHELL_UNREAD_KEY = 'hepai-shell-community-unread';

const readHepaiShellUnread = () => {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(HEPAI_SHELL_UNREAD_KEY) !== 'false';
  } catch {
    return true;
  }
};

const writeHepaiShellUnread = (unread: boolean) => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(HEPAI_SHELL_UNREAD_KEY, unread ? 'true' : 'false');
  } catch {
  }
};

type ClientOnboardingStep = 'welcome' | 'interest' | 'done';

const readDemoOnboardingStep = (): ClientOnboardingStep => {
  if (typeof window === 'undefined') return 'welcome';
  try {
    const raw = window.sessionStorage.getItem(CLIENT_ONBOARDING_STEP_KEY);
    if (raw === 'interest' || raw === 'done') return raw;
  } catch {
  }
  return 'welcome';
};

const persistDemoOnboardingStep = (step: ClientOnboardingStep) => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CLIENT_ONBOARDING_STEP_KEY, step);
  } catch {
  }
};

const clearDemoOnboardingStep = () => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CLIENT_ONBOARDING_STEP_KEY);
  } catch {
  }
};
const SELECTED_INTEREST_TAGS_KEY = 'hepai-selected-interest-tags';
const EMOTION_ENTRY_HIDDEN_KEY = 'hepai-emotion-entry-hidden';
const DEPARTMENT_SCOPE_LIMITED_KEY = 'hepai-department-scope-limited';
const MEMOIR_PEER_ONLY_KEY = 'hepai-memoir-peer-only';
const CARD_FREQUENCY_KEY = 'hepai-card-frequency';
const CARE_SIGNAL_CLOSED_KEY = 'hepai-care-signal-closed';
const CONNECTED_PEERS_KEY = 'hepai-connected-peers';

export type DingTalkWorkbenchAppId =
  | 'mail'
  | 'security'
  | 'hepai-client'
  | 'hepai-admin'
  | 'calendar'
  | 'space';

const CLIENT_STORAGE_KEYS = [
  WELCOME_SEEN_KEY,
  INTEREST_TAGS_SEEN_KEY,
  SELECTED_INTEREST_TAGS_KEY,
  HELP_INTRO_DISMISSED_KEY,
  EMOTION_ENTRY_HIDDEN_KEY,
  DEPARTMENT_SCOPE_LIMITED_KEY,
  MEMOIR_PEER_ONLY_KEY,
  CARD_FREQUENCY_KEY,
  CARE_SIGNAL_CLOSED_KEY,
  CONNECTED_PEERS_KEY,
] as const;

const clearClientStorage = () => {
  if (typeof window === 'undefined') return;
  CLIENT_STORAGE_KEYS.forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
    }
  });
};

type CardFrequency = 'daily' | 'twice-weekly' | 'pause-7-days';

interface CalendarEventData {
  id: string;
  date: string;
  day: number;
  title: string;
  time: string;
  sourceCardId?: string;
  sourceLabel: string;
  colorClass: string;
}

const buildInfoCardCalendarEvent = (card: CardData): CalendarEventData => ({
  id: `event-${card.id}`,
  date: '2026-05-29',
  day: 29,
  title: card.infoDetails?.theme ? '新青年分享会' : card.badge,
  time: card.infoDetails?.time?.match(/\d{1,2}:\d{2}/)?.[0] || '14:00',
  sourceCardId: card.id,
  sourceLabel: '信息卡预约',
  colorClass: 'bg-[#5640DA] text-white',
});

const mapApiCalendarEvent = (event: {
  id: string;
  title: string;
  date: string;
  startsAt: string;
  sourceCardId?: string;
  sourceLabel: string;
}): CalendarEventData => ({
  id: event.id,
  date: event.date,
  day: Number(event.date.slice(-2)),
  title: event.title,
  time: event.startsAt.slice(11, 16),
  sourceCardId: event.sourceCardId,
  sourceLabel: event.sourceLabel,
  colorClass: 'bg-[#5640DA] text-white',
});

const readSavedInterestTags = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SELECTED_INTEREST_TAGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed
      .filter((tag): tag is string => (
        typeof tag === 'string' && tag.trim().length > 0 && tag.trim() !== '其他'
      ))
      .map((tag) => tag.trim())));
  } catch {
    return [];
  }
};

const readSavedEmotionEntryHidden = () => {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(EMOTION_ENTRY_HIDDEN_KEY) === 'true';
  } catch {
    return false;
  }
};

const readSavedBoolean = (key: string, fallback: boolean) => {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.localStorage.getItem(key);
    if (saved === null) return fallback;
    return saved === 'true';
  } catch {
    return fallback;
  }
};

const readSavedCardFrequency = (): CardFrequency => {
  if (typeof window === 'undefined') return 'daily';
  try {
    const saved = window.localStorage.getItem(CARD_FREQUENCY_KEY);
    return saved === 'twice-weekly' || saved === 'pause-7-days' ? saved : 'daily';
  } catch {
    return 'daily';
  }
};

const readSavedConnectedPeers = (): ConnectedPeer[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CONNECTED_PEERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((peer): peer is ConnectedPeer => (
      peer
      && typeof peer.id === 'string'
      && typeof peer.name === 'string'
      && typeof peer.department === 'string'
      && typeof peer.avatarEmoji === 'string'
      && Array.isArray(peer.traits)
      && typeof peer.connectedAtDay === 'number'
    ));
  } catch {
    return [];
  }
};

const persistSetting = (key: string, value: string | boolean) => {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
  }
};

const readClientOnboardingState = () => {
  if (typeof window === 'undefined') {
    return { showClientOnboarding: true, showInterestTags: false };
  }
  if (isDemoClientEntry) {
    const step = readDemoOnboardingStep();
    return {
      showClientOnboarding: step !== 'done',
      showInterestTags: step === 'interest',
    };
  }
  const welcomeSeen = window.localStorage.getItem(WELCOME_SEEN_KEY) === 'true';
  const interestSeen = window.localStorage.getItem(INTEREST_TAGS_SEEN_KEY) === 'true';
  return {
    showClientOnboarding: !welcomeSeen || !interestSeen,
    showInterestTags: welcomeSeen && !interestSeen,
  };
};

const displayDepartment = (department: string, limitToBroadDepartment: boolean) => {
  if (!department) return '本部门';
  if (!limitToBroadDepartment) return department;
  if (department.includes('-')) return department.split('-')[0];
  if (department.endsWith('组')) return department.replace(/组$/, '方向');
  if (department.endsWith('小组')) return department.replace(/小组$/, '方向');
  if (department.endsWith('团队')) return department.replace(/团队$/, '方向');
  return department;
};

const adaptGreetingToOnboardingDay = (message: string, onboardingDays: number) => {
  const baseMessage = message || '你好，看到你也有相似兴趣，想认识一下。';
  if (onboardingDays <= 7) return baseMessage;
  const identityPhrase = onboardingDays <= 30
    ? '我也是同批入职的'
    : '我们也是同期入职的';

  return baseMessage
    .replace('我也是这周入职的', identityPhrase)
    .replace('我是这周入职的', identityPhrase)
    .replace('这周入职的', '同期入职的');
};

const applyDepartmentPreferenceToCard = (card: CardData, limitToBroadDepartment: boolean): CardData => {
  if (card.type !== 'peer' || !card.peerInfo) return card;
  const nextDepartment = displayDepartment(card.peerInfo.department, limitToBroadDepartment);
  if (nextDepartment === card.peerInfo.department) return card;
  return {
    ...card,
    content: card.content.replace(card.peerInfo.department, nextDepartment),
    tags: card.tags?.map((tag) => (tag === card.peerInfo?.department ? nextDepartment : tag)),
    peerInfo: {
      ...card.peerInfo,
      department: nextDepartment,
    },
  };
};

export default function App() {
  const [activePlugin, setActivePlugin] = useState<HepaiPluginId | null>(null);
  const standaloneEntry = initialAppEntry.standalone;
  const [isClientLoggedIn, setIsClientLoggedIn] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [hasEnteredPlatform, setHasEnteredPlatform] = useState(false);
  const [entryChannel, setEntryChannel] = useState<HepaiPluginId | null>(null);
  const [showClientOnboarding, setShowClientOnboarding] = useState(true);

  const [activeTab, setActiveTab] = useState<'home' | 'help' | 'settings'>('home');
  const [cards, setCards] = useState<CardData[]>(() => [buildWelcomeDayOneCard()]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [onboardingDays, setOnboardingDays] = useState(1);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventData[]>([]);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatCardId, setActiveChatCardId] = useState<string | null>(null);
  const [activeChatRecipient, setActiveChatRecipient] = useState({
    name: '小张',
    dept: '数据分析部',
    avatar: '张',
  });
  const [prefilledMessage, setPrefilledMessage] = useState('');

  const [isCancelSheetOpen, setIsCancelSheetOpen] = useState(false);
  const [cancellingCardId, setCancellingCardId] = useState<string | null>(null);
  const [showInterestTags, setShowInterestTags] = useState(false);
  const [hepaiCommunityUnread, setHepaiCommunityUnread] = useState(() => readHepaiShellUnread());
  const [selectedInterestTags, setSelectedInterestTags] = useState<string[]>(() => readSavedInterestTags());
  const [isEmotionEntryHidden, setIsEmotionEntryHidden] = useState(false);
  const [emotionByDay, setEmotionByDay] = useState<Record<number, EmotionType>>({});
  const [emotionCompanionDismissedByDay, setEmotionCompanionDismissedByDay] = useState<Record<number, boolean>>({});
  const [baselineCardsByDay, setBaselineCardsByDay] = useState<Record<number, CardData[]>>({});
  const selectedEmotion = emotionByDay[onboardingDays] ?? null;
  const isEmotionCompanionActive =
    (selectedEmotion === 'orange' || selectedEmotion === 'blue')
    && !(emotionCompanionDismissedByDay[onboardingDays] ?? false);
  const effectiveEmotionForCards: EmotionType | null = (() => {
    if (selectedEmotion === 'gray') return 'gray';
    if (isEmotionCompanionActive) return selectedEmotion;
    return null;
  })();

  const [isDepartmentScopeLimited, setIsDepartmentScopeLimited] = useState(true);
  const [isMemoirPeerOnly, setIsMemoirPeerOnly] = useState(true);
  const [cardFrequency, setCardFrequency] = useState<CardFrequency>('daily');
  const [isCareSignalClosed, setIsCareSignalClosed] = useState(false);
  const [connectedPeers, setConnectedPeers] = useState<ConnectedPeer[]>([]);
  const [helpIntroResetVersion, setHelpIntroResetVersion] = useState(0);
  const triggerToast = (_msg: string) => {
    // Toast notifications disabled
  };
  const skipNextCardRefreshRef = useRef(true);

  const handleSelectEmotion = useCallback((emotion: EmotionType) => {
    const prevEmotion = emotionByDay[onboardingDays] ?? null;
    const isLowEmotion = emotion === 'orange' || emotion === 'blue';
    const wasLowEmotion = prevEmotion === 'orange' || prevEmotion === 'blue';

    if (isLowEmotion && !wasLowEmotion) {
      setBaselineCardsByDay((prev) => {
        if (prev[onboardingDays]?.length) return prev;
        return {
          ...prev,
          [onboardingDays]: resolveDemoCardsFromDay(onboardingDays, cards, {
            frequency: cardFrequency,
            interestTags: selectedInterestTags,
            emotion: null,
          }),
        };
      });
    }

    if (isLowEmotion) {
      setEmotionCompanionDismissedByDay((prev) => ({ ...prev, [onboardingDays]: false }));
    }

    setEmotionByDay((prev) => ({ ...prev, [onboardingDays]: emotion }));
  }, [onboardingDays, emotionByDay, cards, cardFrequency, selectedInterestTags]);

  const handleReturnToDailyPush = useCallback(() => {
    setEmotionCompanionDismissedByDay((prev) => ({ ...prev, [onboardingDays]: true }));
    skipNextCardRefreshRef.current = true;
    const baseline = baselineCardsByDay[onboardingDays];
    if (baseline?.length) {
      setCards(baseline);
      setCurrentCardIndex(0);
      return;
    }
    setCards((prev) => resolveDemoCardsFromDay(onboardingDays, prev, {
      frequency: cardFrequency,
      interestTags: selectedInterestTags,
      emotion: null,
    }));
    setCurrentCardIndex(0);
  }, [onboardingDays, baselineCardsByDay, cardFrequency, selectedInterestTags]);

  const restartClientOnboardingFlow = useCallback(() => {
    clearDemoOnboardingStep();
    try {
      window.localStorage.removeItem(WELCOME_SEEN_KEY);
      window.localStorage.removeItem(INTEREST_TAGS_SEEN_KEY);
      window.localStorage.removeItem(SELECTED_INTEREST_TAGS_KEY);
    } catch {
    }
    setShowClientOnboarding(true);
    setShowInterestTags(false);
  }, []);

  const resetClientDemoState = useCallback(() => {
    clearClientStorage();
    restartClientOnboardingFlow();
    setCards([buildWelcomeDayOneCard()]);
    setCurrentCardIndex(0);
    setOnboardingDays(1);
    setCalendarEvents([]);
    setSelectedInterestTags([]);
    setEmotionByDay({});
    setEmotionCompanionDismissedByDay({});
    setBaselineCardsByDay({});
    setIsEmotionEntryHidden(false);
    setIsDepartmentScopeLimited(true);
    setIsMemoirPeerOnly(true);
    setCardFrequency('daily');
    setIsCareSignalClosed(false);
    setConnectedPeers([]);
    setActiveTab('home');
    setActivePlugin(null);
    setHepaiCommunityUnread(true);
    writeHepaiShellUnread(true);
    setHelpIntroResetVersion((value) => value + 1);
    skipNextCardRefreshRef.current = true;
  }, [restartClientOnboardingFlow]);

  const bootstrapClientSession = useCallback((options?: { resetCards?: boolean; forceGuide?: boolean }) => {
    setHasEnteredPlatform(true);
    setEntryChannel('hepai-client');
    setIsClientLoggedIn(true);
    skipNextCardRefreshRef.current = true;

    const forceGuide = options?.forceGuide || (isDemoClientEntry && shouldForceClientOnboardingGuide());
    if (forceGuide) {
      resetClientDemoState();
      stripClientOnboardingGuideParam();
      return;
    }

    setActivePlugin(null);
    setHepaiCommunityUnread(true);
    writeHepaiShellUnread(true);
    if (options?.resetCards !== false) {
      setOnboardingDays(1);
      setCurrentCardIndex(0);
      setCards([buildWelcomeDayOneCard()]);
    }
    const onboarding = readClientOnboardingState();
    setShowClientOnboarding(onboarding.showClientOnboarding);
    setShowInterestTags(onboarding.showInterestTags);
  }, [resetClientDemoState]);

  useEffect(() => {
    if (hasEnteredPlatform) return;
    ensureCanonicalDemoEntryUrl();
  }, [hasEnteredPlatform]);

  const cardResolveOptions = {
    frequency: cardFrequency,
    interestTags: selectedInterestTags,
    emotion: effectiveEmotionForCards,
  };
  const normalizedCards = resolveCardsForOnboardingDay(onboardingDays, cards, cardResolveOptions);
  const currentCard = normalizedCards[currentCardIndex] || normalizedCards[0] || null;

  const withResolvedCards = (
    prev: CardData[],
    mutator: (resolved: CardData[]) => CardData[],
  ) => mutator(resolveCardsForOnboardingDay(onboardingDays, prev, cardResolveOptions, prev));

  const rememberConnectedPeer = (card: CardData) => {
    if (card.type !== 'peer' || !card.peerInfo) return;
    const nextPeer: ConnectedPeer = {
      id: card.peerInfo.name,
      name: card.peerInfo.name,
      avatarEmoji: card.peerInfo.avatarEmoji,
      department: displayDepartment(card.peerInfo.department, isDepartmentScopeLimited),
      traits: [...card.peerInfo.traits],
      connectedAtDay: onboardingDays,
    };

    setConnectedPeers((prev) => {
      const withoutDuplicate = prev.filter((peer) => peer.id !== nextPeer.id);
      const next = [nextPeer, ...withoutDuplicate].slice(0, 8);
      try {
        window.localStorage.setItem(CONNECTED_PEERS_KEY, JSON.stringify(next));
      } catch {
      }
      return next;
    });
  };

  const resetClientSessionState = () => {
    resetClientDemoState();
  };

  useEffect(() => {
    if (activePlugin !== 'hepai-client' || !isClientLoggedIn) return;

    let isCancelled = false;
    skipNextCardRefreshRef.current = true;

    void (async () => {
      try {
        await apiClient.loginWithDingTalk('dev-mock-auth-code');
        if (isCancelled) return;
        const monthEvents = await apiClient.getCalendarEvents({ month: '2026-05' }).catch(() => ({ month: '2026-05', items: [] }));
        if (isCancelled) return;
        setCalendarEvents(monthEvents.items.map(mapApiCalendarEvent));
      } catch (error) {
        console.warn('MVP API optional bootstrap failed, continuing with local demo data.', error);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [activePlugin, isClientLoggedIn]);

  useEffect(() => {
    if (activePlugin !== 'hepai-client' || !isClientLoggedIn) return;
    if (skipNextCardRefreshRef.current) {
      skipNextCardRefreshRef.current = false;
      return;
    }

    setCards((prev) => {
      const next = resolveDemoCardsFromDay(onboardingDays, prev, cardResolveOptions);
      if (
        prev.length === next.length
        && prev.every((card, index) => {
          const candidate = next[index];
          return candidate
            && card.id === candidate.id
            && card.status === candidate.status
            && card.isFull === candidate.isFull
            && card.sceneInfo?.joinedCount === candidate.sceneInfo?.joinedCount;
        })
      ) {
        return prev;
      }
      return next;
    });
    setCurrentCardIndex(0);
  }, [activePlugin, isClientLoggedIn, onboardingDays, cardFrequency, selectedInterestTags, effectiveEmotionForCards]);

  const syncInfoCardToCalendar = (card: CardData) => {
    if (card.type !== 'info') return;
    const nextEvent = buildInfoCardCalendarEvent(card);
    setCalendarEvents((prev) => (
      prev.some((item) => item.sourceCardId === card.id) ? prev : [...prev, nextEvent]
    ));
  };

  const markHepaiCommunityRead = useCallback(() => {
    setHepaiCommunityUnread(false);
    writeHepaiShellUnread(false);
  }, []);

  const handleWelcomeOnboardingComplete = () => {
    window.localStorage.setItem(WELCOME_SEEN_KEY, 'true');
    if (isDemoClientEntry) {
      persistDemoOnboardingStep('interest');
      setShowInterestTags(true);
      return;
    }
    if (window.localStorage.getItem(INTEREST_TAGS_SEEN_KEY) !== 'true') {
      setShowInterestTags(true);
      return;
    }
    setShowClientOnboarding(false);
  };

  const finishInterestTags = (selectedTags: string[]) => {
    window.localStorage.setItem(INTEREST_TAGS_SEEN_KEY, 'true');
    window.localStorage.setItem(SELECTED_INTEREST_TAGS_KEY, JSON.stringify(selectedTags));
    window.localStorage.setItem(WELCOME_SEEN_KEY, 'true');
    if (isDemoClientEntry) {
      persistDemoOnboardingStep('done');
    }
    setSelectedInterestTags(selectedTags);
    setShowInterestTags(false);
    setShowClientOnboarding(false);
    triggerToast(selectedTags.length > 0 ? '收到，后续推荐会更贴近你的兴趣' : '已跳过兴趣采集');
  };

  const updateInterestTags = (nextTags: string[]) => {
    window.localStorage.setItem(SELECTED_INTEREST_TAGS_KEY, JSON.stringify(nextTags));
    window.localStorage.setItem(INTEREST_TAGS_SEEN_KEY, 'true');
    setSelectedInterestTags(nextTags);
    triggerToast(nextTags.length > 0 ? '兴趣标签已更新' : '兴趣标签已清空');
  };

  const handleToggleEmotionEntryHidden = (nextValue: boolean) => {
    setIsEmotionEntryHidden(nextValue);
    persistSetting(EMOTION_ENTRY_HIDDEN_KEY, nextValue);
    triggerToast(nextValue ? '首页将不再显示情绪轻签。' : '首页已恢复情绪轻签。');
  };

  const handleToggleDepartmentScope = (nextValue: boolean) => {
    setIsDepartmentScopeLimited(nextValue);
    persistSetting(DEPARTMENT_SCOPE_LIMITED_KEY, nextValue);
    triggerToast(nextValue ? '以后只显示大部门，不显示小组。' : '已允许显示更完整的部门信息。');
  };

  const handleToggleMemoirPeerOnly = (nextValue: boolean) => {
    setIsMemoirPeerOnly(nextValue);
    persistSetting(MEMOIR_PEER_ONLY_KEY, nextValue);
    triggerToast(nextValue ? '时光画卷仅限同期同事可见。' : '已放宽时光画卷可见范围。');
  };

  const handleUpdateCardFrequency = (nextValue: CardFrequency) => {
    setCardFrequency(nextValue);
    persistSetting(CARD_FREQUENCY_KEY, nextValue);
    const label = nextValue === 'daily' ? '每日一卡' : nextValue === 'twice-weekly' ? '每周2次' : '暂停7天';
    triggerToast(`已改为${label}。`);
  };

  const handleToggleCareSignalClosed = (nextValue: boolean) => {
    setIsCareSignalClosed(nextValue);
    persistSetting(CARE_SIGNAL_CLOSED_KEY, nextValue);
    triggerToast(nextValue ? '已关闭这类关怀提醒。' : '已恢复这类关怀提醒。');
  };

  const applyLocalSceneJoin = (card: CardData) => {
    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => {
        if (item.id !== card.id || !item.sceneInfo) return item;
        if (item.sceneRejoinBlocked || item.sceneInfo.joinedCount >= item.sceneInfo.totalSlots) {
          return {
            ...item,
            status: 'shown',
            isFull: true,
            sceneRejoinBlocked: false,
            sceneInfo: {
              ...item.sceneInfo,
              joinedCount: item.sceneInfo.totalSlots,
            },
          };
        }
        const nextJoined = item.sceneInfo.joinedCount + 1;
        const isFull = nextJoined >= item.sceneInfo.totalSlots;
        return {
          ...item,
          status: 'acted',
          isFull,
          sceneRejoinBlocked: false,
          sceneInfo: {
            ...item.sceneInfo,
            joinedCount: Math.min(nextJoined, item.sceneInfo.totalSlots),
          },
        };
      })
    )));
  };

  const applyLocalInfoAct = (card: CardData) => {
    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => (item.id === card.id ? { ...item, status: 'acted' } : item))
    )));
    syncInfoCardToCalendar(card);
  };

  const completeCardAction = async (card: CardData) => {
    if (card.id.includes('daily-memoir-preview') || card.badge === '时光画卷') {
      setCards((prev) => withResolvedCards(prev, (resolved) => (
        resolved.map((item) => (item.id === card.id ? { ...item, status: 'acted' } : item))
      )));
      setActiveTab('settings');
      triggerToast('已打开 90 天时光画卷预览');
      return;
    }

    if (isWelcomeDayOneCard(card)) {
      setCards((prev) => withResolvedCards(prev, (resolved) => (
        resolved.map((item) => (item.id === card.id ? { ...item, status: 'acted' } : item))
      )));
      return;
    }

    if (card.type === 'info') {
      applyLocalInfoAct(card);
      triggerToast('已同步个人钉钉日程，到时自动提醒');
      void apiClient.actCard(card.id).catch((error) => {
        console.warn('Failed to persist info card action.', error);
      });
      return;
    }

    if (card.type === 'scene') {
      const isRejoinAfterWithdraw = Boolean(card.sceneRejoinBlocked);
      applyLocalSceneJoin(card);
      triggerToast(
        isRejoinAfterWithdraw
          ? '饭局已经满了，这名额被其他同期同事抢先啦'
          : '拼桌成功，匿名碰头暗号已在下方准备好！',
      );
      void apiClient.actCard(card.id).catch((error) => {
        console.warn('Failed to persist scene card action.', error);
      });
      return;
    }

    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => (item.id === card.id ? { ...item, status: 'acted' } : item))
    )));
    void apiClient.actCard(card.id).catch((error) => {
      console.warn('Failed to persist card action.', error);
    });
  };

  const handleCardAction = async (cardId: string) => {
    const card = resolveCardsForOnboardingDay(onboardingDays, cards, cardResolveOptions)
      .find((item) => item.id === cardId);
    if (!card) return;

    if (card.type === 'peer') {
      setActiveChatCardId(cardId);
      setActiveChatRecipient({
        name: card.peerInfo?.name || '同期伙伴',
        dept: displayDepartment(card.peerInfo?.department || '本部门', isDepartmentScopeLimited),
        avatar: card.peerInfo?.avatarEmoji || '友',
      });
      setPrefilledMessage(adaptGreetingToOnboardingDay(card.prefilledMsg || '', onboardingDays));
      setIsChatOpen(true);
      return;
    }

    void completeCardAction(card);
  };

  const handleSendMessage = (finalText: string) => {
    const sentCardId = activeChatCardId;
    setIsChatOpen(false);
    setActiveChatCardId(null);

    if (!sentCardId) return;

    const sentCard = resolveCardsForOnboardingDay(onboardingDays, cards, cardResolveOptions)
      .find((item) => item.id === sentCardId);
    if (sentCard) rememberConnectedPeer(sentCard);

    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => (
        item.id === sentCardId ? { ...item, status: 'acted', prefilledMsg: finalText } : item
      ))
    )));

    void apiClient.actCard(sentCardId, { message: finalText }).catch((error) => {
      console.warn('Failed to persist peer card action.', error);
    });
    triggerToast('已发送，去钉钉看看 TA 的回复 →');
  };

  const handleCardDismiss = async (cardId: string) => {
    const card = resolveCardsForOnboardingDay(onboardingDays, cards, cardResolveOptions)
      .find((item) => item.id === cardId);

    if (card && isWelcomeDayOneCard(card)) {
      setCards((prev) => withResolvedCards(prev, (resolved) => (
        resolved.map((item) => (
          item.id === cardId ? { ...item, status: 'pending' } : item
        ))
      )));
      return;
    }

    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => (
        item.id === cardId ? { ...item, status: 'dismissed' } : item
      ))
    )));
    triggerToast('已安全忽略，明天将推荐全新卡片');

    void apiClient.dismissCard(cardId).catch((error) => {
      console.warn('Failed to persist card dismiss.', error);
    });
  };

  const restoreSceneCardToShown = (card: CardData): CardData => ({
    ...card,
    status: 'shown',
    isFull: false,
    sceneRejoinBlocked: true,
    sceneInfo: card.sceneInfo
      ? {
        ...card.sceneInfo,
        joinedCount: Math.max(0, card.sceneInfo.joinedCount - 1),
      }
      : card.sceneInfo,
  });

  const handleCardReset = (cardId: string) => {
    const card = resolveCardsForOnboardingDay(onboardingDays, cards, cardResolveOptions)
      .find((item) => item.id === cardId);
    if (card?.type === 'scene' && card.status === 'acted') {
      setCancellingCardId(cardId);
      setIsCancelSheetOpen(true);
      return;
    }

    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => (
        item.id === cardId ? { ...item, status: 'shown', isFull: false } : item
      ))
    )));
  };

  const handleCancelConfirm = () => {
    if (cancellingCardId) {
      setCards((prev) => withResolvedCards(prev, (resolved) => (
        resolved.map((item) => (
          item.id === cancellingCardId ? restoreSceneCardToShown(item) : item
        ))
      )));
      triggerToast('已退出 · 名额已让出');
    }
    setIsCancelSheetOpen(false);
    setCancellingCardId(null);
    setActiveTab('home');
  };

  const handleExportMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      onboardingDays,
      selectedInterestTags,
      settings: {
        isDepartmentScopeLimited,
        isMemoirPeerOnly,
        cardFrequency,
        isEmotionEntryHidden,
        isCareSignalClosed,
        selectedEmotion,
        emotionByDay,
      },
      cards,
      calendarEvents,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hepai-my-data.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    triggerToast('你的和·拍数据已开始下载。');
  };

  const handleDeleteAccount = () => {
    clearClientStorage();
    resetClientSessionState();
    triggerToast('已清空和·拍本地记录，回到首次进入状态。');
  };

  const handleCardShow = (cardId: string) => {
    setCards((prev) => withResolvedCards(prev, (resolved) => (
      resolved.map((item) => (
        item.id === cardId ? { ...item, status: 'shown' } : item
      ))
    )));
  };

  const handleEmployeeLogin = () => {
    bootstrapClientSession({ forceGuide: true });
  };

  const handleHrLogin = () => {
    setHasEnteredPlatform(true);
    setEntryChannel('hepai-admin');
    setIsAdminLoggedIn(true);
    setActivePlugin('hepai-admin');
  };

  const handleOpenPlugin = (plugin: HepaiPluginId) => {
    if (entryChannel && plugin !== entryChannel) return;
    setActivePlugin(plugin);
    if (plugin === 'hepai-client') {
      setIsClientLoggedIn(true);
      markHepaiCommunityRead();
    }
    if (plugin === 'hepai-admin') {
      setIsAdminLoggedIn(true);
    }
  };

  const handleBackToEntryGate = () => {
    setHasEnteredPlatform(false);
    setEntryChannel(null);
    setActivePlugin(null);
    window.history.replaceState(null, '', buildClientDemoResetUrl());
  };

  const appShell = !hasEnteredPlatform ? (
    <DingTalkLoginPage
      onEmployeeLogin={handleEmployeeLogin}
      onHrLogin={handleHrLogin}
    />
  ) : (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white font-sans text-slate-800 antialiased">
      <ClientWorkspace
        standalone={standaloneEntry}
        entryChannel={entryChannel}
        activePlugin={activePlugin}
        setActivePlugin={setActivePlugin}
        onOpenPlugin={handleOpenPlugin}
        onBackToEntryGate={handleBackToEntryGate}
        isClientLoggedIn={isClientLoggedIn}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentCard={currentCard}
        currentCardIndex={currentCardIndex}
        setCurrentCardIndex={setCurrentCardIndex}
        cards={cards}
        setCards={setCards}
        calendarEvents={calendarEvents}
        onboardingDays={onboardingDays}
        setOnboardingDays={setOnboardingDays}
        showClientOnboarding={showClientOnboarding}
        setShowClientOnboarding={setShowClientOnboarding}
        handleCardAction={handleCardAction}
        handleCardDismiss={handleCardDismiss}
        handleCardReset={handleCardReset}
        handleCardShow={handleCardShow}
        triggerToast={triggerToast}
        isChatOpen={isChatOpen}
        closeChatSheet={() => {
          setIsChatOpen(false);
          setActiveChatCardId(null);
        }}
        activeChatRecipient={activeChatRecipient}
        prefilledMessage={prefilledMessage}
        handleSendMessage={handleSendMessage}
        isCancelSheetOpen={isCancelSheetOpen}
        closeCancelSheet={() => {
          setIsCancelSheetOpen(false);
          setCancellingCardId(null);
        }}
        handleCancelConfirm={handleCancelConfirm}
        showInterestTags={showInterestTags}
        onWelcomeOnboardingComplete={handleWelcomeOnboardingComplete}
        onShowInterestTags={() => setShowInterestTags(true)}
        onCompleteInterestTags={finishInterestTags}
        onSkipInterestTags={() => finishInterestTags([])}
        selectedInterestTags={selectedInterestTags}
        connectedPeers={connectedPeers}
        onUpdateInterestTags={updateInterestTags}
        isEmotionEntryHidden={isEmotionEntryHidden}
        selectedEmotion={selectedEmotion}
        emotionByDay={emotionByDay}
        onSelectEmotion={handleSelectEmotion}
        onReturnToDailyPush={handleReturnToDailyPush}
        onToggleEmotionEntryHidden={handleToggleEmotionEntryHidden}
        isDepartmentScopeLimited={isDepartmentScopeLimited}
        onToggleDepartmentScope={handleToggleDepartmentScope}
        isMemoirPeerOnly={isMemoirPeerOnly}
        onToggleMemoirPeerOnly={handleToggleMemoirPeerOnly}
        cardFrequency={cardFrequency}
        onUpdateCardFrequency={handleUpdateCardFrequency}
        isCareSignalClosed={isCareSignalClosed}
        onToggleCareSignalClosed={handleToggleCareSignalClosed}
        onExportMyData={handleExportMyData}
        onDeleteAccount={handleDeleteAccount}
        helpIntroResetVersion={helpIntroResetVersion}
        hepaiCommunityUnread={hepaiCommunityUnread}
        onHepaiCommunityRead={markHepaiCommunityRead}
      />
    </div>
  );

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-white font-sans text-slate-800 antialiased">
      {appShell}
    </div>
  );
}

interface ClientWorkspaceProps {
  standalone?: boolean;
  entryChannel: HepaiPluginId | null;
  activePlugin: HepaiPluginId | null;
  setActivePlugin: (plugin: HepaiPluginId | null) => void;
  onOpenPlugin: (plugin: HepaiPluginId) => void;
  onBackToEntryGate: () => void;
  isClientLoggedIn: boolean;
  activeTab: 'home' | 'help' | 'settings';
  setActiveTab: (tab: 'home' | 'help' | 'settings') => void;
  currentCard: CardData | null;
  currentCardIndex: number;
  setCurrentCardIndex: (idx: number) => void;
  cards: CardData[];
  setCards: React.Dispatch<React.SetStateAction<CardData[]>>;
  calendarEvents: CalendarEventData[];
  onboardingDays: number;
  setOnboardingDays: (days: number) => void;
  showClientOnboarding: boolean;
  setShowClientOnboarding: (value: boolean) => void;
  handleCardAction: (cardId: string) => void;
  handleCardDismiss: (cardId: string) => void;
  handleCardReset: (cardId: string) => void;
  handleCardShow: (cardId: string) => void;
  triggerToast: (msg: string) => void;
  isChatOpen: boolean;
  closeChatSheet: () => void;
  activeChatRecipient: {
    name: string;
    dept: string;
    avatar: string;
  };
  prefilledMessage: string;
  handleSendMessage: (finalText: string) => void;
  isCancelSheetOpen: boolean;
  closeCancelSheet: () => void;
  handleCancelConfirm: () => void;
  showInterestTags: boolean;
  onWelcomeOnboardingComplete: () => void;
  onShowInterestTags: () => void;
  onCompleteInterestTags: (selectedTags: string[]) => void;
  onSkipInterestTags: () => void;
  selectedInterestTags: string[];
  connectedPeers: ConnectedPeer[];
  onUpdateInterestTags: (selectedTags: string[]) => void;
  isEmotionEntryHidden: boolean;
  selectedEmotion: EmotionType | null;
  emotionByDay: Record<number, EmotionType>;
  onSelectEmotion: (emotion: EmotionType) => void;
  onReturnToDailyPush: () => void;
  onToggleEmotionEntryHidden: (nextValue: boolean) => void;
  isDepartmentScopeLimited: boolean;
  onToggleDepartmentScope: (nextValue: boolean) => void;
  isMemoirPeerOnly: boolean;
  onToggleMemoirPeerOnly: (nextValue: boolean) => void;
  cardFrequency: CardFrequency;
  onUpdateCardFrequency: (nextValue: CardFrequency) => void;
  isCareSignalClosed: boolean;
  onToggleCareSignalClosed: (nextValue: boolean) => void;
  onExportMyData: () => void;
  onDeleteAccount: () => void;
  helpIntroResetVersion: number;
  hepaiCommunityUnread: boolean;
  onHepaiCommunityRead: () => void;
}

function ClientWorkspace({
  standalone = false,
  entryChannel,
  activePlugin,
  setActivePlugin,
  onOpenPlugin,
  onBackToEntryGate,
  isClientLoggedIn,
  activeTab,
  setActiveTab,
  currentCard,
  currentCardIndex,
  setCurrentCardIndex,
  cards,
  setCards,
  calendarEvents,
  onboardingDays,
  setOnboardingDays,
  showClientOnboarding,
  setShowClientOnboarding,
  handleCardAction,
  handleCardDismiss,
  handleCardReset,
  handleCardShow,
  triggerToast,
  isChatOpen,
  closeChatSheet,
  activeChatRecipient,
  prefilledMessage,
  handleSendMessage,
  isCancelSheetOpen,
  closeCancelSheet,
  handleCancelConfirm,
  showInterestTags,
  onWelcomeOnboardingComplete,
  onShowInterestTags,
  onCompleteInterestTags,
  onSkipInterestTags,
  selectedInterestTags,
  connectedPeers,
  onUpdateInterestTags,
  isEmotionEntryHidden,
  selectedEmotion,
  emotionByDay,
  onSelectEmotion,
  onReturnToDailyPush,
  onToggleEmotionEntryHidden,
  isDepartmentScopeLimited,
  onToggleDepartmentScope,
  isMemoirPeerOnly,
  onToggleMemoirPeerOnly,
  cardFrequency,
  onUpdateCardFrequency,
  isCareSignalClosed,
  onToggleCareSignalClosed,
  onExportMyData,
  onDeleteAccount,
  helpIntroResetVersion,
  hepaiCommunityUnread,
  onHepaiCommunityRead,
}: ClientWorkspaceProps) {
  const renderClientPanel = () => (
      <H5AppContent
        embedInMobileShell={false}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentCard={currentCard}
        currentCardIndex={currentCardIndex}
        setCurrentCardIndex={setCurrentCardIndex}
        onboardingDays={onboardingDays}
        setOnboardingDays={setOnboardingDays}
        showClientOnboarding={showClientOnboarding}
        setShowClientOnboarding={setShowClientOnboarding}
        handleCardAction={handleCardAction}
        handleCardDismiss={handleCardDismiss}
        handleCardReset={handleCardReset}
        handleCardShow={handleCardShow}
        triggerToast={triggerToast}
        isChatOpen={isChatOpen}
        closeChatSheet={closeChatSheet}
        activeChatRecipient={activeChatRecipient}
        prefilledMessage={prefilledMessage}
        handleSendMessage={handleSendMessage}
        isCancelSheetOpen={isCancelSheetOpen}
        closeCancelSheet={closeCancelSheet}
        handleCancelConfirm={handleCancelConfirm}
        showInterestTags={showInterestTags}
        onWelcomeOnboardingComplete={onWelcomeOnboardingComplete}
        onShowInterestTags={onShowInterestTags}
        onCompleteInterestTags={onCompleteInterestTags}
        onSkipInterestTags={onSkipInterestTags}
        selectedInterestTags={selectedInterestTags}
        connectedPeers={connectedPeers}
        onUpdateInterestTags={onUpdateInterestTags}
        isEmotionEntryHidden={isEmotionEntryHidden}
        selectedEmotion={selectedEmotion}
        emotionByDay={emotionByDay}
        onSelectEmotion={onSelectEmotion}
        onReturnToDailyPush={onReturnToDailyPush}
        onToggleEmotionEntryHidden={onToggleEmotionEntryHidden}
        isDepartmentScopeLimited={isDepartmentScopeLimited}
        onToggleDepartmentScope={onToggleDepartmentScope}
        isMemoirPeerOnly={isMemoirPeerOnly}
        onToggleMemoirPeerOnly={onToggleMemoirPeerOnly}
        cardFrequency={cardFrequency}
        onUpdateCardFrequency={onUpdateCardFrequency}
        isCareSignalClosed={isCareSignalClosed}
        onToggleCareSignalClosed={onToggleCareSignalClosed}
        onExportMyData={onExportMyData}
        onDeleteAccount={onDeleteAccount}
        helpIntroResetVersion={helpIntroResetVersion}
      />
  );

  const renderPluginPanel = () => {
    if (activePlugin === 'hepai-client') {
      return renderClientPanel();
    }

    if (activePlugin === 'hepai-admin') {
      return (
        <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
          <AdminLayout toast={triggerToast} />
        </div>
      );
    }

    return null;
  };

  if (standalone) {
    return (
      <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#F3F6FB]">
        <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
          {renderPluginPanel()}
        </div>
      </div>
    );
  }

  const shellProps = {
    activePlugin,
    lockedPlugin: entryChannel,
    onOpenPlugin,
    onBackToEntryGate,
    onExitPlugin: () => setActivePlugin(null),
    renderPlugin: renderPluginPanel,
    hepaiChatSubtitle: onboardingDays <= 1 ? '你有一份入职大礼包' : '今日卡片已送达',
    hepaiHasUnread: hepaiCommunityUnread,
    onHepaiCommunityRead,
  } as const;

  return (
    <div key={entryChannel ?? 'idle'} className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <DingTalkWebShell {...shellProps} />
    </div>
  );
}

function SecurityAssistantPage({
  onDeviceLogout,
  onChangePassword,
  onSettings,
}: {
  onDeviceLogout: () => void;
  onChangePassword: () => void;
  onSettings: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[#F3F6FB] text-slate-900">
      <div className="shrink-0 px-6 pt-3">
        <div className="flex h-[74px] items-center justify-between border-b border-[#DCE2EC]">
          <div className="flex items-center gap-3">
            <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[16px] bg-[#D9F9B8]">
              <ShieldCheck className="h-8 w-8 fill-[#22C55E] text-white" strokeWidth={2.7} />
            </div>
            <h2 className="text-[22px] font-black tracking-tight">钉钉安全助手</h2>
          </div>
          <button
            type="button"
            onClick={onSettings}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-white/70 hover:text-slate-700"
            aria-label="钉钉安全助手设置"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-12">
        <div className="mx-auto flex max-w-[720px] flex-col items-center">
          <div className="space-y-5 text-center text-[18px] font-semibold text-slate-500">
            <p>2025 年 11月 30 日 00:00</p>
            <p>云端仅支持查看 180 天以内的聊天消息</p>
            <p>05月27日 18:12</p>
          </div>

          <div className="mt-14 flex w-full items-start gap-4">
            <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[16px] bg-[#D9F9B8]">
              <ShieldCheck className="h-8 w-8 fill-[#22C55E] text-white" strokeWidth={2.7} />
            </div>

            <div className="w-full max-w-[520px] overflow-hidden rounded-[18px] border border-[#DADFE8] bg-white shadow-sm">
              <div className="p-6">
                <h3 className="text-[24px] font-medium tracking-tight text-slate-900">钉钉安全提醒</h3>
                <p className="mt-1 text-[18px] text-slate-400">2026-05-27</p>

                <div className="mt-5 space-y-5 text-[18px] leading-relaxed text-slate-800">
                  <p>钉钉安全提醒：你的钉钉账号在新的设备登录。</p>
                  <ul className="list-disc space-y-2 pl-7">
                    <li>登录时间：2026-05-27 18:12:24</li>
                    <li>登录设备：yuan的MacBook Air</li>
                    <li>登录方式：扫码登录</li>
                  </ul>
                  <p>如果这不是你本人的操作，你的钉钉账号可能已经泄漏。请及时修改密码。</p>
                </div>

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    onClick={onDeviceLogout}
                    className="w-full rounded-full bg-[#F0F1F3] px-5 py-3 text-[17px] font-medium text-slate-800 transition hover:bg-[#E7E9EC] active:scale-[0.99]"
                  >
                    点击退出非本人的在线设备
                  </button>
                  <button
                    type="button"
                    onClick={onChangePassword}
                    className="w-full rounded-full bg-[#F0F1F3] px-5 py-3 text-[17px] font-medium text-slate-800 transition hover:bg-[#E7E9EC] active:scale-[0.99]"
                  >
                    点击进入修改密码
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E1E5EC] px-5 py-3 text-slate-400">
                <span className="text-[15px] font-medium">点此拒收</span>
                <div className="flex items-center gap-3 text-slate-900">
                  <ThumbsUp className="h-5 w-5" />
                  <ThumbsDown className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarAssistantPage({
  events,
}: {
  events: CalendarEventData[];
  onQuickCreate: () => void;
  onSettings: () => void;
}) {
  const monthCells = [
    { day: 26, muted: true, lunar: '初十' },
    { day: 27, muted: true, lunar: '十一' },
    { day: 28, muted: true, lunar: '十二' },
    { day: 29, muted: true, lunar: '十三' },
    { day: 30, muted: true, lunar: '十四' },
    { day: 1, lunar: '十五', tag: '休' },
    { day: 2, lunar: '十六', tag: '休' },
    { day: 3, lunar: '十七', tag: '休' },
    { day: 4, lunar: '十八', tag: '休' },
    { day: 5, lunar: '立夏', tag: '休' },
    { day: 6, lunar: '二十' },
    { day: 7, lunar: '廿一' },
    { day: 8, lunar: '廿二' },
    { day: 9, lunar: '廿三', tag: '班' },
    { day: 10, lunar: '廿四' },
    { day: 11, lunar: '廿五' },
    { day: 12, lunar: '廿六' },
    { day: 13, lunar: '廿七' },
    { day: 14, lunar: '廿八' },
    { day: 15, lunar: '廿九' },
    { day: 16, lunar: '三十' },
    { day: 17, lunar: '四月' },
    { day: 18, lunar: '初二' },
    { day: 19, lunar: '初三' },
    { day: 20, lunar: '初四' },
    { day: 21, lunar: '小满' },
    { day: 22, lunar: '初六' },
    { day: 23, lunar: '初七' },
    { day: 24, lunar: '初八' },
    { day: 25, lunar: '初九' },
    { day: 26, lunar: '初十' },
    { day: 27, lunar: '十一' },
    { day: 28, lunar: '十二' },
    { day: 29, lunar: '十三', selected: true },
    { day: 30, lunar: '十四' },
    { day: 31, lunar: '十五' },
    { day: 1, muted: true, lunar: '十六' },
    { day: 2, muted: true, lunar: '十七' },
    { day: 3, muted: true, lunar: '十八' },
    { day: 4, muted: true, lunar: '十九' },
    { day: 5, muted: true, lunar: '芒种' },
    { day: 6, muted: true, lunar: '廿一' },
  ];
  const weekLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-white text-slate-900">
        <div className="flex h-[104px] shrink-0 items-center justify-between px-8">
          <div className="flex items-center gap-7">
            <button type="button" className="rounded-lg border border-[#E5E7EE] px-4 py-2 text-[18px] font-bold text-slate-300 shadow-xs">
              今天
            </button>
            <span className="text-[42px] font-light leading-none text-slate-500">‹</span>
            <span className="text-[42px] font-light leading-none text-slate-500">›</span>
            <h2 className="text-[32px] font-black tracking-tight">2026年5月</h2>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex rounded-xl bg-[#F0F1F4] p-1 text-[18px] font-black text-slate-600">
              {['日', '周', '月', '列表'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`rounded-lg px-4 py-2 ${item === '月' ? 'bg-white text-slate-900 shadow-sm' : ''}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <Search className="h-6 w-6 text-slate-500" />
          </div>
        </div>

        <div className="grid h-16 shrink-0 grid-cols-7 border-b border-[#E8EAF0] text-[18px] font-black">
          {weekLabels.map((label) => (
            <div key={label} className="flex items-center px-6">{label}</div>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
          {monthCells.map((cell, index) => {
            const dayEvents = cell.selected ? events.filter((event) => event.day === 29) : [];
            return (
              <div
                key={`${cell.day}-${index}`}
                className="relative border-b border-r border-[#EEF0F4] bg-white px-6 py-5"
              >
                <div className="flex items-center gap-3">
                  <span className={`text-[25px] font-black ${cell.muted ? 'text-slate-300' : 'text-slate-900'} ${cell.selected ? 'flex h-12 w-12 items-center justify-center rounded-xl bg-[#1D63FF] text-white' : ''}`}>
                    {cell.day}
                  </span>
                  <span className={`text-[19px] font-bold ${cell.muted ? 'text-slate-300' : cell.selected ? 'text-[#1D63FF]' : 'text-slate-400'}`}>
                    {cell.lunar}
                  </span>
                  {cell.tag && (
                    <span className={`text-[19px] font-black ${cell.tag === '休' ? 'text-[#17C65A]' : 'text-[#F97316]'}`}>
                      {cell.tag}
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-1">
                  {dayEvents.length > 0 && (
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#5640DA] px-1.5 text-xs font-black text-white">
                      {dayEvents.length}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
    </div>
  );
}

const CLIENT_NAV_TABS = [
  { id: 'home' as const, label: '首页' },
  { id: 'help' as const, label: '求助盒子' },
  { id: 'settings' as const, label: '我的' },
];

interface H5AppContentProps {
  activeTab: 'home' | 'help' | 'settings';
  setActiveTab: (tab: 'home' | 'help' | 'settings') => void;
  currentCard: CardData | null;
  currentCardIndex: number;
  setCurrentCardIndex: (idx: number) => void;
  onboardingDays: number;
  setOnboardingDays: (days: number) => void;
  showClientOnboarding: boolean;
  setShowClientOnboarding: (value: boolean) => void;
  handleCardAction: (cardId: string) => void;
  handleCardDismiss: (cardId: string) => void;
  handleCardReset: (cardId: string) => void;
  handleCardShow: (cardId: string) => void;
  triggerToast: (msg: string) => void;
  isChatOpen: boolean;
  closeChatSheet: () => void;
  activeChatRecipient: {
    name: string;
    dept: string;
    avatar: string;
  };
  prefilledMessage: string;
  handleSendMessage: (finalText: string) => void;
  isCancelSheetOpen: boolean;
  closeCancelSheet: () => void;
  handleCancelConfirm: () => void;
  showInterestTags: boolean;
  onWelcomeOnboardingComplete: () => void;
  onShowInterestTags: () => void;
  onCompleteInterestTags: (selectedTags: string[]) => void;
  onSkipInterestTags: () => void;
  selectedInterestTags: string[];
  connectedPeers: ConnectedPeer[];
  onUpdateInterestTags: (selectedTags: string[]) => void;
  isEmotionEntryHidden: boolean;
  selectedEmotion: EmotionType | null;
  emotionByDay: Record<number, EmotionType>;
  onSelectEmotion: (emotion: EmotionType) => void;
  onReturnToDailyPush: () => void;
  onToggleEmotionEntryHidden: (nextValue: boolean) => void;
  isDepartmentScopeLimited: boolean;
  onToggleDepartmentScope: (nextValue: boolean) => void;
  isMemoirPeerOnly: boolean;
  onToggleMemoirPeerOnly: (nextValue: boolean) => void;
  cardFrequency: CardFrequency;
  onUpdateCardFrequency: (nextValue: CardFrequency) => void;
  isCareSignalClosed: boolean;
  onToggleCareSignalClosed: (nextValue: boolean) => void;
  onExportMyData: () => void;
  onDeleteAccount: () => void;
  helpIntroResetVersion: number;
  embedInMobileShell?: boolean;
}

function H5AppContent({
  activeTab,
  setActiveTab,
  currentCard,
  currentCardIndex,
  setCurrentCardIndex,
  onboardingDays,
  setOnboardingDays,
  showClientOnboarding,
  setShowClientOnboarding,
  handleCardAction,
  handleCardDismiss,
  handleCardReset,
  handleCardShow,
  triggerToast,
  isChatOpen,
  closeChatSheet,
  activeChatRecipient,
  prefilledMessage,
  handleSendMessage,
  isCancelSheetOpen,
  closeCancelSheet,
  handleCancelConfirm,
  showInterestTags,
  onWelcomeOnboardingComplete,
  onShowInterestTags,
  onCompleteInterestTags,
  onSkipInterestTags,
  selectedInterestTags,
  connectedPeers,
  onUpdateInterestTags,
  isEmotionEntryHidden,
  selectedEmotion,
  emotionByDay,
  onSelectEmotion,
  onReturnToDailyPush,
  onToggleEmotionEntryHidden,
  isDepartmentScopeLimited,
  onToggleDepartmentScope,
  isMemoirPeerOnly,
  onToggleMemoirPeerOnly,
  cardFrequency,
  onUpdateCardFrequency,
  isCareSignalClosed,
  onToggleCareSignalClosed,
  onExportMyData,
  onDeleteAccount,
  helpIntroResetVersion,
  embedInMobileShell = false,
}: H5AppContentProps) {
  const displayCard = currentCard ? applyDepartmentPreferenceToCard(currentCard, isDepartmentScopeLimited) : null;
  const [showDayDemoPanel, setShowDayDemoPanel] = useState(false);
  const dayButtonClickTimerRef = useRef<number | null>(null);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const isDailyCardPaused = cardFrequency === 'pause-7-days';
  const frequencyNotice = cardFrequency === 'twice-weekly'
    ? '已改为每周2次，今天这张卡仍为你保留'
    : cardFrequency === 'pause-7-days'
      ? '每日一卡已暂停，7天后再继续推送'
      : '';
  const demoDays = [
    { day: 1, label: 'D1', hint: '欢迎卡' },
    { day: 2, label: 'D2', hint: '同期卡' },
    { day: 3, label: 'D3', hint: '午餐搭子' },
    { day: 4, label: 'D4', hint: 'HR信息' },
    { day: 15, label: 'D15', hint: '信息卡' },
    { day: 30, label: 'D30', hint: '同期卡' },
    { day: 83, label: 'D83', hint: '画卷预览' },
    { day: 90, label: 'D90', hint: '画卷定档' },
  ];
  const updateDemoDay = (nextDay: number) => {
    const safeDay = Math.min(Math.max(Math.round(nextDay), 1), 120);
    setOnboardingDays(safeDay);
    setCurrentCardIndex(0);
  };

  const handleDayButtonClick = () => {
    if (dayButtonClickTimerRef.current !== null) {
      window.clearTimeout(dayButtonClickTimerRef.current);
      dayButtonClickTimerRef.current = null;
      setShowDayDemoPanel((value) => !value);
      return;
    }

    dayButtonClickTimerRef.current = window.setTimeout(() => {
      dayButtonClickTimerRef.current = null;
      updateDemoDay(onboardingDays + 1);
    }, 280);
  };

  useEffect(() => () => {
    if (dayButtonClickTimerRef.current !== null) {
      window.clearTimeout(dayButtonClickTimerRef.current);
    }
  }, []);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  return (
    <div id="hepai-h5-app-shell" className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#FBF9F8]">
          {!embedInMobileShell && (
          <div className="bg-white text-gray-800 px-8 py-4 flex items-center border-b border-gray-100 z-40 select-none shrink-0">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-9 w-9 rounded-[14px]" />
              <div>
                <span className="text-[20px] font-black tracking-tight text-gray-900 font-sans select-none">和·拍</span>
                <p className="text-xs font-bold text-slate-400">钉钉工作台插件</p>
              </div>
            </div>
          </div>
          )}

          {embedInMobileShell && !showClientOnboarding && (
            <div className="relative z-40 flex shrink-0 justify-end border-b border-gray-100 bg-white px-4 py-2.5">
              <button
                type="button"
                onClick={handleDayButtonClick}
                className="rounded-full border border-[#E4DFFF] bg-[#E4DFFF] px-3 py-1.5 text-xs font-black tracking-wide text-[#5640DA] transition hover:bg-[#DAD3FF] active:scale-[0.98]"
                aria-expanded={showDayDemoPanel}
                title="单击下一天，双击打开设置"
              >
                入职第{onboardingDays}天
              </button>
            </div>
          )}

          {showClientOnboarding ? (
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#FBF9F8]">
                {!showInterestTags ? (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <OnboardingPage
                      onComplete={onWelcomeOnboardingComplete}
                      onSkip={onWelcomeOnboardingComplete}
                    />
                  </div>
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <InterestTagsPage
                      onComplete={onCompleteInterestTags}
                      onSkip={onSkipInterestTags}
                    />
                  </div>
                )}
            </div>
          ) : (
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              {!embedInMobileShell && (
                <nav
                  className="z-30 flex shrink-0 items-center justify-between border-b border-[#E8ECF0] bg-[#F7F8FA] px-8 select-none"
                  aria-label="顶部导航"
                >
                  <div className="flex items-center gap-8">
                    {CLIENT_NAV_TABS.map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative cursor-pointer px-1 py-3.5 text-[14px] transition-colors ${
                            isActive
                              ? 'font-semibold text-[#5640DA]'
                              : 'font-medium text-[#4A4F57] hover:text-[#1B1C1C]'
                          }`}
                        >
                          {tab.label}
                          {isActive && (
                            <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#5640DA]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="relative py-2">
                    <button
                      type="button"
                      onClick={handleDayButtonClick}
                      className="rounded-full border border-[#E4DFFF] bg-[#E4DFFF] px-4 py-2 text-sm font-black tracking-wide text-[#5640DA] transition hover:bg-[#DAD3FF] active:scale-[0.98]"
                      aria-expanded={showDayDemoPanel}
                      title="单击下一天，双击打开设置"
                    >
                      入职第{onboardingDays}天
                    </button>
                    {showDayDemoPanel && (
                      <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-[280px] rounded-[20px] border border-[#EEEAFB] bg-white p-3 text-left shadow-[0_18px_45px_rgba(31,35,64,0.12)]">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-[12px] font-black text-[#1B1C1C]">演示天数</span>
                          <span className="rounded-full bg-[#E4DFFF] px-2.5 py-1 text-[11px] font-black text-[#5640DA]">
                            D{onboardingDays}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {demoDays.map((item) => (
                            <button
                              key={item.day}
                              type="button"
                              onClick={() => {
                                updateDemoDay(item.day);
                                setShowDayDemoPanel(false);
                              }}
                              className={`rounded-[12px] px-1.5 py-2 text-center transition active:scale-[0.98] ${
                                onboardingDays === item.day
                                  ? 'bg-[#5640DA] text-white shadow-[0_8px_18px_rgba(86,64,218,0.2)]'
                                  : 'bg-[#F8F7FC] text-[#6E688E] hover:bg-[#F1EEFF]'
                              }`}
                            >
                              <span className="block text-[11px] font-black">{item.label}</span>
                              <span className="mt-0.5 block text-[8.5px] font-bold opacity-75">{item.hint}</span>
                            </button>
                          ))}
                        </div>
                        <div className="mt-3 rounded-[14px] bg-[#F8F7FC] px-3 py-2.5">
                          <input
                            type="range"
                            min={1}
                            max={120}
                            step={1}
                            value={onboardingDays}
                            onChange={(event) => updateDemoDay(Number(event.target.value))}
                            className="h-2 w-full cursor-pointer accent-[#5640DA]"
                            aria-label="调整演示入职天数"
                          />
                          <div className="mt-2 flex items-center justify-between text-[9px] font-black text-[#A09BB7]">
                            <span>D1</span>
                            <span>D83</span>
                            <span>D90+</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </nav>
              )}

              <div
                ref={mainScrollRef}
                data-help-scroll-root
                className={`relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-[#FBF9F8] pt-6 [scrollbar-gutter:stable] ${embedInMobileShell ? 'px-4 pb-28' : 'px-8 pb-8'}`}
              >
                <AnimatePresence mode="sync" initial={false}>
                  {activeTab === 'home' && (
                    <div
                      key="card-tab"
                      className="mx-auto flex w-full max-w-[760px] flex-col justify-start space-y-5"
                    >
                      {frequencyNotice && (
                        <div className="rounded-[18px] border border-[#E7E2FF] bg-[#FBF9F8] px-4 py-3 text-[11.5px] font-bold text-[#5640DA]">
                          {frequencyNotice}
                        </div>
                      )}
                      {isDailyCardPaused ? (
                        <div className="rounded-[24px] border border-stone-100 bg-white p-6 text-center shadow-xs">
                          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FBF9F8] text-[#5640DA]">
                            <Bell className="h-5 w-5" />
                          </div>
                          <h3 className="text-[15px] font-black text-[#1B1C1C]">这几天先不推新卡</h3>
                          <p className="mt-2 text-[12px] font-semibold text-stone-400">
                            想恢复时，可以在设置里改回每日一卡。
                          </p>
                          <button
                            type="button"
                            onClick={() => onUpdateCardFrequency('daily')}
                            className="mt-4 rounded-full bg-[#5640DA] px-5 py-2.5 text-[12px] font-black text-white shadow-[0_8px_18px_rgba(86,64,218,0.18)] active:scale-[0.98]"
                          >
                            恢复每日一卡
                          </button>
                        </div>
                      ) : displayCard ? (
                        <div className="min-h-[248px]">
                          <DailyCard
                            card={displayCard}
                            onAction={handleCardAction}
                            onDismiss={handleCardDismiss}
                            onReset={handleCardReset}
                            onShow={handleCardShow}
                            onReturnToDailyPush={displayCard.isQuietCompanion ? () => onReturnToDailyPush() : undefined}
                            onboardingDays={onboardingDays}
                          />
                        </div>
                      ) : (
                        <div className="rounded-[24px] border border-stone-100 bg-white p-6 text-center shadow-xs">
                          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E4DFFF] text-[#5640DA]">
                            <Bell className="h-5 w-5" />
                          </div>
                          <h3 className="text-[15px] font-black text-[#1B1C1C]">今天先不推新卡</h3>
                          <p className="mt-2 text-[12px] font-semibold text-stone-400">
                            和·拍会按你的节奏，等下一个合适的时间再送达。
                          </p>
                        </div>
                      )}
                      {!isEmotionEntryHidden && (
                        <EmotionCheckIn
                          selectedEmotion={selectedEmotion}
                          dailySelections={emotionByDay}
                          onSelectEmotion={onSelectEmotion}
                          onboardingDays={onboardingDays}
                        />
                      )}
                    </div>
                  )}

                  {activeTab === 'help' && (
                    <div className="mx-auto w-full max-w-[760px]">
                      <HelpBox
                        toast={triggerToast}
                        onboardingDays={onboardingDays}
                        selectedInterestTags={selectedInterestTags}
                        introResetVersion={helpIntroResetVersion}
                      />
                    </div>
                  )}

                  {activeTab === 'settings' && (
                    <div
                      key="settings-tab"
                      className="mx-auto w-full max-w-[760px] space-y-4 text-left font-sans text-stone-800"
                    >
                      <MemoirModule
                        toast={triggerToast}
                        onboardingDays={onboardingDays}
                        connectedPeers={connectedPeers}
                        selectedInterestTags={selectedInterestTags}
                        onUpdateInterestTags={onUpdateInterestTags}
                        isEmotionEntryHidden={isEmotionEntryHidden}
                        onToggleEmotionEntryHidden={onToggleEmotionEntryHidden}
                        isDepartmentScopeLimited={isDepartmentScopeLimited}
                        onToggleDepartmentScope={onToggleDepartmentScope}
                        isMemoirPeerOnly={isMemoirPeerOnly}
                        onToggleMemoirPeerOnly={onToggleMemoirPeerOnly}
                        cardFrequency={cardFrequency}
                        onUpdateCardFrequency={onUpdateCardFrequency}
                        isCareSignalClosed={isCareSignalClosed}
                        onToggleCareSignalClosed={onToggleCareSignalClosed}
                        onExportMyData={onExportMyData}
                        onDeleteAccount={onDeleteAccount}
                      />
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {embedInMobileShell && (
                <div className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center px-6 select-none">
                  <nav
                    className="pointer-events-auto mx-auto flex w-full max-w-[380px] items-center justify-between rounded-[22px] border border-[var(--hp-outline-variant)]/35 bg-white/95 px-2 py-1 shadow-[0_8px_32px_rgba(27,28,28,0.1),var(--hp-card-shadow)] backdrop-blur-md"
                    aria-label="底部导航"
                  >
                    {([
                      { id: 'home' as const, label: '首页', icon: 'nav-home' as const },
                      { id: 'help' as const, label: '求助盒子', icon: 'nav-help' as const },
                      { id: 'settings' as const, label: '我的', icon: 'nav-mine' as const },
                    ]).map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          aria-label={tab.label}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[var(--hp-control-radius)] px-2 py-1 transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[var(--hp-primary-fixed)]'
                              : 'bg-transparent hover:bg-[var(--hp-surface-container-low)]'
                          }`}
                        >
                          <HepaiIcon
                            name={tab.icon}
                            className="text-[18px]"
                            toneClassName={
                              isActive ? 'text-[var(--hp-primary)]' : 'text-[var(--hp-outline)]'
                            }
                            filled={isActive}
                            aria-hidden={false}
                          />
                          <span
                            className={`text-[10px] font-semibold leading-none ${
                              isActive ? 'text-[var(--hp-primary)]' : 'text-[var(--hp-outline)]'
                            }`}
                          >
                            {tab.label}
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              )}
            </div>
          )}
          <MessageConfirmSheet
            isOpen={isChatOpen}
            onClose={closeChatSheet}
            recipientName={activeChatRecipient.name}
            recipientDept={activeChatRecipient.dept}
            recipientAvatar={activeChatRecipient.avatar}
            prefilledText={prefilledMessage}
            onSend={handleSendMessage}
          />

          <SceneCancelConfirmSheet
            isOpen={isCancelSheetOpen}
            onClose={closeCancelSheet}
            onConfirm={handleCancelConfirm}
          />

    </div>
  );
}
