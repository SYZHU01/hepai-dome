import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response } from 'express';
import type { CardData } from './src/types';
import { enterpriseServices, resetDevUserSession, type EnterpriseUser } from './server/enterprise';
import {
  createDefaultCardPresets,
  PEER_CARD_SAMPLES,
  PEER_INTEREST_TAGS,
} from './src/data/peerCardSamples';
import {
  getDailyCardDecision,
  type DailyCardBehaviorState,
  type DailyCardDecision,
} from './src/data/dailyCardSamples';
import {
  DINING_LOCATIONS,
  findDiningLocationBySceneLocation,
} from './src/data/diningLocations';
import {
  createDefaultHelpQuestions,
  HELP_BOX_CATEGORY_LABELS,
  HELP_BOX_RELEVANCE_HINTS,
  type HelpAnswerSample,
  type HelpLeaning,
  type HelpQuestionSample,
  type HelpScope,
} from './src/data/helpBoxSamples';

type HelpAnswer = HelpAnswerSample;
type HelpQuestion = HelpQuestionSample;

interface CalendarEvent {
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

const app = express();
const port = Number(process.env.PORT || process.env.API_PORT || 3001);
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const shouldServeFrontend = fs.existsSync(path.join(distDir, 'index.html'));

app.use(express.json({ limit: '1mb' }));

const currentUser: EnterpriseUser = {
  id: 'u-dev-001',
  name: '同期伙伴',
  department: '数据分析部',
  cohort: '2026-Q2-运营中心C批次',
  onboardingDays: 1,
  hasCompletedOnboarding: false,
  roles: ['employee'],
};

let cards: CardData[] = createDefaultCardPresets();

const initialDailyCardBehavior: DailyCardBehaviorState = {
  consecutivePeerSkips: 0,
  consecutiveSceneActs: 0,
  consecutiveIgnoredDays: 0,
  noInteractionDays: 0,
};

const dailyCardBehavior: DailyCardBehaviorState = { ...initialDailyCardBehavior };

const questions: HelpQuestion[] = createDefaultHelpQuestions();

const normalizeHelpQuestion = (question: HelpQuestion): HelpQuestion => ({
  ...question,
  answered: question.answered || question.answers.length > 0,
});

const getHelpQuestionFingerprint = (question: HelpQuestion) =>
  `${question.userScope}::${question.title.trim()}::${question.content.trim()}`;

const dedupeHelpQuestions = (items: HelpQuestion[]): HelpQuestion[] => {
  const seenIds = new Set<string>();
  const mineIndexByFingerprint = new Map<string, number>();
  const result: HelpQuestion[] = [];

  for (const item of items.map(normalizeHelpQuestion)) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);

    if (item.userScope === 'mine') {
      const fingerprint = getHelpQuestionFingerprint(item);
      const existingIndex = mineIndexByFingerprint.get(fingerprint);
      if (existingIndex !== undefined) {
        const existing = result[existingIndex];
        const existingResolved = existing.answered || existing.answers.length > 0;
        const itemResolved = item.answered || item.answers.length > 0;
        if (itemResolved && !existingResolved) {
          result[existingIndex] = item;
        }
        continue;
      }
      mineIndexByFingerprint.set(fingerprint, result.length);
    }

    result.push(item);
  }

  return result;
};

const calendarEvents: CalendarEvent[] = [];

const apiResponse = <T>(res: Response, data: T, status = 200) => {
  res.status(status).json({ success: true, data });
};

const apiError = (res: Response, message: string, status = 400) => {
  res.status(status).json({ success: false, error: { message } });
};

const createEntityId = (prefix: string) => (
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
);

const getPagination = (req: Request) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const pageSize = Math.min(Math.max(Number(req.query.pageSize || 20), 1), 100);
  return { page, pageSize };
};

const getStringArrayQuery = (value: Request['query'][string]) => {
  if (Array.isArray(value)) return value.flatMap((item) => String(item).split(','));
  if (typeof value === 'string') return value.split(',');
  return [];
};

const normalizeHelpInterestText = (value: string) => (
  value
    .replace(/^[^\p{L}\p{N}#]+/u, '')
    .replace(/\s+/g, '')
    .toLowerCase()
);

const getHelpInterestMatch = (question: HelpQuestion, interestTags: string[]) => {
  const searchableText = normalizeHelpInterestText([
    question.title,
    question.content,
    question.relevanceHint || '',
    ...question.tags,
  ].join(' '));

  return interestTags.find((tag) => {
    const normalizedTag = normalizeHelpInterestText(tag);
    return normalizedTag && searchableText.includes(normalizedTag);
  });
};

const isHelpInterestRelevanceHint = (hint?: string) => (
  Boolean(hint && (hint.includes('兴趣标签') || hint.includes('兴趣卡片')))
);

const rankHelpQuestionsByInterest = (list: HelpQuestion[], interestTags: string[]) => (
  list
    .map((question, index) => {
      const matchedInterest = getHelpInterestMatch(question, interestTags);
      const cleanedQuestion = isHelpInterestRelevanceHint(question.relevanceHint)
        ? { ...question, relevanceHint: undefined }
        : question;
      return {
        question: matchedInterest
          ? {
            ...cleanedQuestion,
            relevanceHint: `你的兴趣标签中包含“${matchedInterest}”`,
          }
          : cleanedQuestion,
        score: matchedInterest ? 1 : 0,
        index,
      };
    })
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map((item) => item.question)
);

const upsertInfoCardCalendarEvent = (card: CardData, dingtalkCalendarEventId?: string) => {
  const existing = calendarEvents.find((event) => event.sourceCardId === card.id && event.userId === currentUser.id);
  if (existing) {
    existing.syncStatus = 'synced';
    existing.dingtalkCalendarEventId = dingtalkCalendarEventId || existing.dingtalkCalendarEventId;
    return existing;
  }

  const event: CalendarEvent = {
    id: `calendar-${card.id}`,
    userId: currentUser.id,
    title: card.infoDetails?.theme ? '新青年分享会' : card.badge,
    date: '2026-05-29',
    startsAt: '2026-05-29T14:00:00+08:00',
    endsAt: '2026-05-29T15:00:00+08:00',
    sourceCardId: card.id,
    sourceLabel: '信息卡预约',
    dingtalkCalendarEventId,
    syncStatus: 'synced',
  };

  calendarEvents.push(event);
  return event;
};

const resetServerSession = () => {
  currentUser.onboardingDays = 1;
  currentUser.hasCompletedOnboarding = false;
  resetDevUserSession();
  Object.assign(dailyCardBehavior, initialDailyCardBehavior);
  delete dailyCardBehavior.lastActionAt;
  cards = createDefaultCardPresets();
  calendarEvents.length = 0;
};

app.get('/api/v1/health', (_req, res) => {
  apiResponse(res, { status: 'ok' });
});

// 1. DingTalk mock login
app.post('/api/v1/auth/dingtalk/login', async (req, res) => {
  const authCode = String(req.body?.authCode || '');
  try {
    resetServerSession();
    const loginResult = await enterpriseServices.loginWithDingTalk(authCode);
    apiResponse(res, loginResult);
  } catch (error) {
    apiError(res, error instanceof Error ? error.message : 'DingTalk login failed');
  }
});

// 2. Current user profile
app.get('/api/v1/me', async (_req, res) => {
  const [user, organization] = await Promise.all([
    enterpriseServices.getCurrentUser(currentUser.id),
    enterpriseServices.getUserOrganization(currentUser.id),
  ]);

  apiResponse(res, {
    ...user,
    organization,
  });
});

// 3. Today cards
app.get('/api/v1/cards/today', (_req, res) => {
  const onboardingDays = Math.max(Number(_req.query.onboardingDays || currentUser.onboardingDays), 1);
  const frequency = String(_req.query.frequency || 'daily') as 'daily' | 'twice-weekly' | 'pause-7-days';
  const interestTags = getStringArrayQuery(_req.query.interestTags)
    .map((tag) => tag.trim())
    .filter(Boolean);
  const emotion = typeof _req.query.emotion === 'string' ? _req.query.emotion : null;
  const decision: DailyCardDecision = getDailyCardDecision({
    onboardingDays,
    frequency,
    behavior: dailyCardBehavior,
    interestTags,
    emotion,
  });

  cards = decision.cards.map((card) => ({ ...card, status: 'pending' as const }));
  apiResponse(res, {
    date: new Date().toISOString().slice(0, 10),
    cards,
    policy: decision.policy,
    weights: decision.weights,
    behavior: dailyCardBehavior,
  });
});

app.get('/api/v1/peer-card-samples', (_req, res) => {
  apiResponse(res, {
    templateId: 'peer_card_v1',
    tags: PEER_INTEREST_TAGS,
    items: PEER_CARD_SAMPLES,
  });
});

app.get('/api/v1/help/samples', (_req, res) => {
  apiResponse(res, {
    templateId: 'help_box_v1',
    categories: HELP_BOX_CATEGORY_LABELS,
    relevanceHints: HELP_BOX_RELEVANCE_HINTS,
    items: createDefaultHelpQuestions(),
  });
});

app.get('/api/v1/calendar/events', (req, res) => {
  const month = String(req.query.month || '2026-05');
  apiResponse(res, {
    month,
    items: calendarEvents.filter((event) => event.userId === currentUser.id && event.date.startsWith(month)),
  });
});

app.get('/api/v1/dining-locations', (_req, res) => {
  apiResponse(res, {
    items: DINING_LOCATIONS,
  });
});

app.get('/api/v1/dining-locations/lookup', (req, res) => {
  const location = String(req.query.location || '');
  apiResponse(res, findDiningLocationBySceneLocation(location));
});

// 4. Act on card
app.post('/api/v1/cards/:cardId/act', async (req, res) => {
  const card = cards.find((item) => item.id === req.params.cardId);
  if (!card) {
    apiError(res, 'card not found', 404);
    return;
  }

  if (card.type === 'scene' && card.sceneInfo) {
    if (card.sceneInfo.joinedCount >= card.sceneInfo.totalSlots) {
      card.isFull = true;
      card.status = 'shown';
      apiResponse(res, {
        card,
        action: 'scene_full',
        message: '本场已满，明天还有新的局',
        behavior: dailyCardBehavior,
      });
      return;
    }
    card.sceneInfo.joinedCount += 1;
  }

  if (card.type === 'peer' && typeof req.body?.message === 'string') {
    card.prefilledMsg = req.body.message.slice(0, 150);
    await enterpriseServices.sendDingTalkGreeting({
      fromUserId: currentUser.id,
      toName: card.peerInfo?.name || '同期伙伴',
      message: card.prefilledMsg,
      cardId: card.id,
    });
  }

  if (card.type === 'scene') {
    dailyCardBehavior.consecutiveSceneActs += 1;
    await enterpriseServices.createSceneGroup({
      userId: currentUser.id,
      card,
    });
  } else {
    dailyCardBehavior.consecutiveSceneActs = 0;
  }

  if (card.type === 'info') {
    const calendarResult = await enterpriseServices.addCalendarEvent({
      userId: currentUser.id,
      card,
    });
    upsertInfoCardCalendarEvent(card, calendarResult.eventId);
  }

  card.status = 'acted';
  dailyCardBehavior.consecutiveIgnoredDays = 0;
  dailyCardBehavior.noInteractionDays = 0;
  dailyCardBehavior.consecutivePeerSkips = 0;
  dailyCardBehavior.lastActionAt = new Date().toISOString();
  apiResponse(res, {
    card,
    action: card.type,
    message: card.actionToast || '操作成功',
    behavior: dailyCardBehavior,
  });
});

// 5. Dismiss card
app.post('/api/v1/cards/:cardId/dismiss', (req, res) => {
  const card = cards.find((item) => item.id === req.params.cardId);
  if (!card) {
    apiError(res, 'card not found', 404);
    return;
  }

  card.status = 'dismissed';
  dailyCardBehavior.consecutiveIgnoredDays += 1;
  dailyCardBehavior.noInteractionDays += 1;
  dailyCardBehavior.consecutiveSceneActs = card.type === 'scene' ? 0 : dailyCardBehavior.consecutiveSceneActs;
  dailyCardBehavior.consecutivePeerSkips = card.type === 'peer'
    ? dailyCardBehavior.consecutivePeerSkips + 1
    : 0;
  dailyCardBehavior.lastActionAt = new Date().toISOString();
  apiResponse(res, {
    card,
    message: '已忽略，后续会降低同类推荐频率',
    behavior: dailyCardBehavior,
  });
});

// 6. Help question list
app.get('/api/v1/help/questions', (req, res) => {
  const scope = String(req.query.scope || 'all') as HelpScope;
  const keyword = String(req.query.keyword || '').trim().toLowerCase();
  const onboardingDays = Math.max(Number(req.query.onboardingDays || currentUser.onboardingDays || 1), 1);
  const interestTags = getStringArrayQuery(req.query.interestTags)
    .map((tag) => tag.trim())
    .filter(Boolean);
  const { page, pageSize } = getPagination(req);

  let list = questions.filter((question) => (question.availableFromDay ?? 1) <= onboardingDays);
  if (scope === 'mine') {
    list = list.filter((question) => question.userScope === 'mine');
  }
  if (scope === 'to-answer') {
    list = list.filter((question) => (
      question.userScope !== 'mine' &&
      !question.answered &&
      (question.userScope === 'to-answer' || Boolean(question.relevanceHint))
    ));
  }
  if (keyword) {
    list = list.filter((question) => {
      return (
        question.title.toLowerCase().includes(keyword) ||
        question.content.toLowerCase().includes(keyword) ||
        question.tags.some((tag) => tag.toLowerCase().includes(keyword))
      );
    });
  }
  list = rankHelpQuestionsByInterest(list, interestTags);
  list = dedupeHelpQuestions(list);

  const start = (page - 1) * pageSize;
  apiResponse(res, {
    items: list.slice(start, start + pageSize),
    total: list.length,
    page,
    pageSize,
  });
});

// 7. Create help question
app.post('/api/v1/help/questions', async (req, res) => {
  const content = String(req.body?.content || '').trim();
  if (!content) {
    apiError(res, 'content is required');
    return;
  }

  const leaning = (req.body?.leaning || 'uncertain') as HelpLeaning;
  const isAnonymous = req.body?.isAnonymous !== false;
  const title = String(req.body?.title || '').trim() || `求助：${content.slice(0, 18)}${content.length > 18 ? '...' : ''}`;
  const imageResult = req.body?.imageUrl
    ? await enterpriseServices.desensitizeImage(String(req.body.imageUrl))
    : null;
  const question: HelpQuestion = {
    id: createEntityId('q'),
    title,
    content,
    time: '刚刚',
    tags: leaning === 'life' ? ['生活互助'] : leaning === 'work' ? ['业务流程'] : ['新人求助'],
    likes: 0,
    hasLiked: false,
    answered: false,
    leaning,
    userScope: 'mine',
    answers: [],
    backendStatus: 'submitted',
    imageUrl: imageResult?.safeImageUrl,
    isAnonymous,
    author: isAnonymous ? undefined : currentUser.name,
    department: isAnonymous ? undefined : currentUser.department,
  };

  questions.unshift(question);
  apiResponse(res, normalizeHelpQuestion(question), 201);
});

// 8. Create answer
app.post('/api/v1/help/questions/:questionId/answers', async (req, res) => {
  const question = questions.find((item) => item.id === req.params.questionId);
  if (!question) {
    apiError(res, 'question not found', 404);
    return;
  }

  const content = String(req.body?.content || '').trim();
  if (!content) {
    apiError(res, 'content is required');
    return;
  }

  const isAnonymous = Boolean(req.body?.isAnonymous);
  const answer: HelpAnswer = {
    id: createEntityId('ans'),
    author: isAnonymous ? '匿名同事' : currentUser.name,
    avatar: isAnonymous ? '👤' : '👨‍💻',
    department: isAnonymous ? undefined : currentUser.department,
    isAnonymous,
    content,
    time: '刚刚',
    likes: 0,
    hasLiked: false,
  };

  question.answers.push(answer);
  question.answered = true;
  await enterpriseServices.sendNotification({
    userId: currentUser.id,
    template: 'help_answered',
    title: '你的求助有新回答',
    body: question.title,
  });

  apiResponse(res, {
    question,
    answer,
  }, 201);
});

if (shouldServeFrontend) {
  app.use(express.static(distDir, { index: false }));
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((_req, res) => {
  apiError(res, 'endpoint not found', 404);
});

app.listen(port, '0.0.0.0', () => {
  const mode = shouldServeFrontend ? 'web + API' : 'API only';
  console.log(`和·拍 server (${mode}) listening on http://0.0.0.0:${port}`);
});
