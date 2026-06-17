/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { 
  Lock, Image as ImageIcon, ThumbsUp, 
  Loader2, AlertCircle, MessageCircle, Search, X
} from 'lucide-react';
import { apiClient } from '../api/client';
import {
  buildDemoAnswerDraft,
  HELP_DEMO_PREFILL,
  HELP_DEMO_PUBLISH_DAY,
} from '../data/helpDemoAutoReply';
import { createDefaultHelpQuestions } from '../data/helpBoxSamples';
import HepaiIcon from './HepaiIcon';

export const HELP_INTRO_DISMISSED_KEY = 'hepai_help_intro_dismissed';

interface Answer {
  id: string;
  author: string;
  avatar: string;
  department?: string; // Optional. Empty means anonymous
  isAnonymous: boolean;
  content: string;
  time: string;
  likes: number;
  hasLiked?: boolean;
}

interface Question {
  id: string;
  title: string;
  content: string;
  time: string;
  tags: string[];
  likes: number;
  hasLiked?: boolean;
  answered: boolean; // true = 已解决, false = 待解答
  leaning: 'life' | 'work' | 'uncertain';
  userScope: 'all' | 'mine' | 'to-answer';
  answers: Answer[];
  imageUrl?: string; // Optional attachment preview image
  backendStatus?: 'submitted' | 'dispatched' | 'expanding' | 'mentor' | 'unresolved';
  dispatchedCount?: number;
  relevanceHint?: string;
  availableFromDay?: number;
  isAnonymous?: boolean;
  author?: string;
  department?: string;
}

interface HelpBoxProps {
  toast: (msg: string) => void;
  onboardingDays: number;
  selectedInterestTags: string[];
  introResetVersion?: number;
}

const normalizeInterestText = (value: string) => (
  value
    .replace(/^[^\p{L}\p{N}#]+/u, '')
    .replace(/\s+/g, '')
    .toLowerCase()
);

const getInterestMatch = (question: Question, selectedInterestTags: string[]) => {
  const searchableText = normalizeInterestText([
    question.title,
    question.content,
    question.relevanceHint || '',
    ...question.tags,
  ].join(' '));

  return selectedInterestTags.find((tag) => {
    const normalizedTag = normalizeInterestText(tag);
    return normalizedTag && searchableText.includes(normalizedTag);
  });
};

const isInterestRelevanceHint = (hint?: string) => (
  Boolean(hint && (hint.includes('兴趣标签') || hint.includes('兴趣卡片')))
);

const sortQuestionsByInterest = (questions: Question[], selectedInterestTags: string[]) => (
  questions
    .map((question, index) => {
      const matchedInterest = getInterestMatch(question, selectedInterestTags);
      const cleanedQuestion = isInterestRelevanceHint(question.relevanceHint)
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

const AnonymousAvatar = ({ size = 'md' }: { size?: 'sm' | 'md' }) => (
  <div className={`${size === 'sm' ? 'h-7 w-7' : 'h-9 w-9'} flex items-center justify-center rounded-full border border-[#E6E1F7] bg-[#F6F4FF] text-[#5640DA]`}>
    <MessageCircle className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]'} strokeWidth={2.4} />
  </div>
);

const RealAvatar = ({ value }: { value: string }) => (
  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF3FF] text-[12px] font-black text-[#5E70A6]">
    {value.length <= 2 ? value : value.slice(0, 1)}
  </div>
);

const isAnonymousQuestion = (question: Question) => question.isAnonymous !== false;

const getQuestionAuthorLabel = (question: Question) => (
  isAnonymousQuestion(question) ? '匿名同期' : question.author || '同期伙伴'
);

const getQuestionDepartmentLabel = (question: Question) => (
  isAnonymousQuestion(question) ? undefined : question.department
);

const isQuestionForViewerToAnswer = (question: Question, skippedQuestionIds: string[]) => (
  question.userScope !== 'mine' &&
  !isQuestionResolved(question) &&
  !skippedQuestionIds.includes(question.id) &&
  (question.userScope === 'to-answer' || Boolean(question.relevanceHint))
);

const isQuestionResolved = (question: Pick<Question, 'answered' | 'answers'>) =>
  question.answered || question.answers.length > 0;

const getQuestionFingerprint = (question: Pick<Question, 'userScope' | 'title' | 'content'>) =>
  `${question.userScope}::${question.title.trim()}::${question.content.trim()}`;

const dedupeHelpQuestions = (items: Question[]): Question[] => {
  const seenIds = new Set<string>();
  const mineIndexByFingerprint = new Map<string, number>();
  const result: Question[] = [];

  for (const item of items) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);

    if (item.userScope === 'mine') {
      const fingerprint = getQuestionFingerprint(item);
      const existingIndex = mineIndexByFingerprint.get(fingerprint);
      if (existingIndex !== undefined) {
        const existing = result[existingIndex];
        if (isQuestionResolved(item) && !isQuestionResolved(existing)) {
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

export default function HelpBox({ toast, onboardingDays, selectedInterestTags, introResetVersion = 0 }: HelpBoxProps) {
  // Navigation View: 'list' (HelpBox_Home) | 'create' (HelpBox_CreateSheet) | 'detail' (HelpBox_Detail) | 'answer-edit' (HelpBox_Answer_Edit)
  const [view, setView] = useState<'list' | 'create' | 'submitted' | 'detail' | 'answer-edit'>('list');
  const getVisibleLocalQuestions = (days: number, interestTags: string[]) =>
    sortQuestionsByInterest(
      (createDefaultHelpQuestions() as Question[]).filter((question) => (question.availableFromDay ?? 1) <= days),
      interestTags,
    );

  const [questions, setQuestions] = useState<Question[]>(() => getVisibleLocalQuestions(onboardingDays, selectedInterestTags));
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  // Home Screen States
  const [activeTab, setActiveTab] = useState<'all' | 'to-answer' | 'mine'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Screen Form States
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formLeaning, setFormLeaning] = useState<'life' | 'work' | 'uncertain'>('uncertain');
  const [questionIsAnonymous, setQuestionIsAnonymous] = useState(true);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dismissedSuggestion, setDismissedSuggestion] = useState(false);
  const [hasDismissedIntro, setHasDismissedIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(HELP_INTRO_DISMISSED_KEY) === 'true';
  });

  // Answer Screen States
  const [answerContent, setAnswerContent] = useState('');
  const [answerIsAnonymous, setAnswerIsAnonymous] = useState(false);
  const [skippedQuestions, setSkippedQuestions] = useState<string[]>([]);
  const shouldShowIntro = onboardingDays <= 1 && !hasDismissedIntro;
  const canUsePublishDemo = onboardingDays >= HELP_DEMO_PUBLISH_DAY;

  const dismissIntro = () => {
    setHasDismissedIntro(true);
    window.localStorage.setItem(HELP_INTRO_DISMISSED_KEY, 'true');
  };

  useEffect(() => {
    setHasDismissedIntro(window.localStorage.getItem(HELP_INTRO_DISMISSED_KEY) === 'true');
  }, [onboardingDays, introResetVersion]);

  const applyDemoPrefill = () => {
    setFormTitle(HELP_DEMO_PREFILL.title.slice(0, 20));
    setFormContent(HELP_DEMO_PREFILL.content);
    setFormLeaning(HELP_DEMO_PREFILL.leaning);
    setQuestionIsAnonymous(true);
  };

  const openAnswerEditor = (question: Question) => {
    setSelectedQuestion(question);
    setAnswerContent(
      buildDemoAnswerDraft(question.id, question.title, question.content, question.leaning),
    );
    setAnswerIsAnonymous(false);
    setView('answer-edit');
  };

  useEffect(() => {
    if (view !== 'create' || !canUsePublishDemo || formTitle.trim() || formContent.trim()) return;
    applyDemoPrefill();
  }, [view, canUsePublishDemo]);

  const seedQuestions = useMemo(
    () => createDefaultHelpQuestions() as Question[],
    [onboardingDays, selectedInterestTags],
  );

  const enrichQuestionWithSeedAnswers = (question: Question): Question => {
    if (isQuestionResolved(question)) return question;

    const byId = seedQuestions.find((item) => item.id === question.id);
    if (byId && isQuestionResolved(byId)) {
      return { ...question, ...byId, answers: byId.answers };
    }

    if (question.userScope !== 'mine') {
      const byTitle = seedQuestions.find(
        (item) => item.title.trim() === question.title.trim() && isQuestionResolved(item),
      );
      if (byTitle) {
        return { ...question, answered: true, answers: byTitle.answers };
      }
    }

    if (/打印机|打印/.test(`${question.title} ${question.content}`)) {
      const printerSeed = seedQuestions.find((item) => item.id === 'help-q-peer-001');
      if (printerSeed?.answers.length) {
        return { ...question, answered: true, answers: printerSeed.answers };
      }
    }

    return question;
  };

  const enrichQuestionListWithSeedAnswers = (items: Question[]) =>
    dedupeHelpQuestions(items.map(enrichQuestionWithSeedAnswers));

  const fetchQuestionList = async () => {
    const result = await apiClient.getHelpQuestions({
      scope: 'all',
      pageSize: 80,
      onboardingDays,
      interestTags: selectedInterestTags,
    });
    return enrichQuestionListWithSeedAnswers(result.items as Question[]);
  };

  useEffect(() => {
    let isCancelled = false;

    const loadQuestions = async () => {
      try {
        const items = await fetchQuestionList();
        if (!isCancelled) {
          setQuestions(items);
        }
      } catch (error) {
        console.warn('MVP help API unavailable, keeping local mock questions.', error);
        if (!isCancelled) {
          setQuestions(
            enrichQuestionListWithSeedAnswers(
              getVisibleLocalQuestions(onboardingDays, selectedInterestTags),
            ),
          );
        }
      }
    };

    loadQuestions();

    return () => {
      isCancelled = true;
    };
  }, [onboardingDays, selectedInterestTags]);

  // Filter Questions based on Home search and active tab
  const questionsByTab = useMemo(() => {
    const matchesSearch = (q: Question) => {
      if (!searchQuery.trim()) return true;
      const lower = searchQuery.toLowerCase();
      return (
        q.title.toLowerCase().includes(lower) ||
        q.content.toLowerCase().includes(lower) ||
        q.tags.some((tag) => tag.toLowerCase().includes(lower))
      );
    };

    return {
      all: questions.filter((q) => q.userScope !== 'mine' && matchesSearch(q)),
      'to-answer': questions.filter(
        (q) => isQuestionForViewerToAnswer(q, skippedQuestions) && matchesSearch(q),
      ),
      mine: questions.filter((q) => q.userScope === 'mine' && matchesSearch(q)),
    };
  }, [questions, searchQuery, skippedQuestions]);

  const filteredQuestions = questionsByTab[activeTab];

  const hasToAnswerReminder = questions.some((q) => (
    isQuestionForViewerToAnswer(q, skippedQuestions)
  ));
  const hasMyAnsweredReminder = questions.some((q) => (
    q.userScope === 'mine' &&
    isQuestionResolved(q)
  ));
  const hasMyPendingReminder = questions.some((q) => (
    q.userScope === 'mine' &&
    !isQuestionResolved(q)
  ));
  const activeHelpReminder = activeTab === 'to-answer' && hasToAnswerReminder
    ? {
      tone: 'answer',
      title: '有同期的问题可能适合你回答',
      body: '方便时看一眼，能帮就搭把手。',
    }
    : activeTab === 'mine' && hasMyAnsweredReminder
      ? {
        tone: 'reply',
        title: '你问过的问题有新回答',
        body: '点开就能看到同期或带教留下的建议。',
      }
      : activeTab === 'mine' && hasMyPendingReminder
        ? {
          tone: 'waiting',
          title: '你的求助已送出',
          body: '有回音时会在这里提醒你。',
        }
        : null;

  // Handle click on card list to view detail
  const handleViewDetail = (q: Question) => {
    setSelectedQuestion(enrichQuestionWithSeedAnswers(q));
    setView('detail');
  };

  // Toggle upvote count for question
  const handleLikeQuestion = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setQuestions(prev => prev.map(q => {
      if (q.id === id) {
        const hasLiked = !q.hasLiked;
        const updated = {
          ...q,
          hasLiked,
          likes: q.likes + (hasLiked ? 1 : -1)
        };
        if (selectedQuestion?.id === id) {
          setSelectedQuestion(updated);
        }
        return updated;
      }
      return q;
    }));
    toast("👍 反馈已记录，我们会推荐给更多伙伴！");
  };

  // Toggle upvote count for answers in Detail
  const handleLikeAnswer = (answerId: string) => {
    if (!selectedQuestion) return;
    const updatedAnswers = selectedQuestion.answers.map(ans => {
      if (ans.id === answerId) {
        const hasLiked = !ans.hasLiked;
        return {
          ...ans,
          hasLiked,
          likes: ans.likes + (hasLiked ? 1 : -1)
        };
      }
      return ans;
    });

    const updatedQ = { ...selectedQuestion, answers: updatedAnswers };
    setSelectedQuestion(updatedQ);

    setQuestions(prev => prev.map(q => q.id === selectedQuestion.id ? updatedQ : q));
    toast("👍 谢谢你的认可！答主的活跃也离不开你的支持哦");
  };

  // Simulate Add DingTalk Friend action (no in-app chat)
  const handleAddDingTalkFriend = (authorName: string) => {
    toast(`📨 已向「${authorName}」发起钉钉好友申请，请前往确认哦`);
  };

  // Simulate image upload preview attachment
  const handleFakeImageUpload = () => {
    // Simulate attaching a mock screenshot image
    setAttachedImage("https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=400&q=80");
    toast("📸 截图已准备好，已自动隐藏敏感信息。");
  };

  // Submit new question form
  const handlePublishQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!formContent.trim()) {
      toast("⚠️ 请先写写你遇到的阻碍呀");
      return;
    }

    setIsSubmitting(true);

    const generatedTitle = formTitle.trim() || `求助：${formContent.slice(0, 18)}...`;
    const publishFingerprint = getQuestionFingerprint({
      userScope: 'mine',
      title: generatedTitle,
      content: formContent.trim(),
    });

    const buildLocalDemoQuestion = (): Question => ({
      id: `local-q-${Date.now()}`,
      title: generatedTitle,
      content: formContent,
      time: '刚刚',
      tags: formLeaning === 'life' ? ['生活互助'] : formLeaning === 'work' ? ['业务流程'] : ['新人求助'],
      likes: 0,
      hasLiked: false,
      answered: false,
      leaning: formLeaning,
      userScope: 'mine',
      answers: [],
      backendStatus: 'submitted',
      imageUrl: attachedImage || undefined,
      isAnonymous: questionIsAnonymous,
    });

    const completePublish = (newQuestion: Question) => {
      setFormTitle('');
      setFormContent('');
      setFormLeaning('uncertain');
      setQuestionIsAnonymous(true);
      setAttachedImage(null);
      setActiveTab('mine');
      setSelectedQuestion(newQuestion);
      setView('submitted');
    };

    try {
      const createdQuestion = await apiClient.createHelpQuestion({
        title: generatedTitle,
        content: formContent,
        leaning: formLeaning,
        isAnonymous: questionIsAnonymous,
        imageUrl: attachedImage || undefined,
      }) as Question;

      try {
        const items = await fetchQuestionList();
        const resolvedQuestion =
          items.find((item) => item.id === createdQuestion.id)
          ?? items.find((item) => getQuestionFingerprint(item) === publishFingerprint)
          ?? createdQuestion;
        setQuestions(items);
        completePublish(resolvedQuestion);
      } catch (refreshError) {
        console.warn('Help list refresh failed after publish, merging created question locally.', refreshError);
        setQuestions((prev) => dedupeHelpQuestions([createdQuestion, ...prev]));
        completePublish(createdQuestion);
      }
    } catch (error) {
      console.warn('Help publish API unavailable, trying refresh before local demo reply.', error);
      try {
        const items = await fetchQuestionList();
        const existingQuestion = items.find(
          (item) => item.userScope === 'mine' && getQuestionFingerprint(item) === publishFingerprint,
        );
        if (existingQuestion) {
          setQuestions(items);
          completePublish(existingQuestion);
          return;
        }
      } catch (refreshError) {
        console.warn('Help list refresh unavailable after publish failure.', refreshError);
      }

      const localQuestion = buildLocalDemoQuestion();
      setQuestions((prev) => dedupeHelpQuestions([localQuestion, ...prev]));
      completePublish(localQuestion);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Publish direct answer from 'answer-edit' view
  const handlePublishAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuestion) return;
    if (!answerContent.trim()) {
      toast("⚠️ 请先写写你的解答建议呀");
      return;
    }

    const buildLocalAnsweredQuestion = (): Question => ({
      ...selectedQuestion,
      answered: true,
      answers: [
        ...selectedQuestion.answers,
        {
          id: `local-ans-${Date.now()}`,
          author: answerIsAnonymous ? '匿名同事' : '你',
          avatar: answerIsAnonymous ? '👤' : '我',
          department: answerIsAnonymous ? undefined : '内容运营部',
          isAnonymous: answerIsAnonymous,
          content: answerContent.trim(),
          time: '刚刚',
          likes: 0,
          hasLiked: false,
        },
      ],
    });

    const finishAnswer = (updatedQ: Question) => {
      setSelectedQuestion(updatedQ);
      setQuestions((prev) => prev.map((q) => (q.id === selectedQuestion.id ? updatedQ : q)));
      setView('detail');
      toast('谢谢你！解答已发表，求助同学现在就能看到啦。');
      setAnswerContent('');
      setAnswerIsAnonymous(false);
    };

    try {
      const result = await apiClient.createHelpAnswer(selectedQuestion.id, {
        content: answerContent,
        isAnonymous: answerIsAnonymous,
      });

      finishAnswer(result.question as Question);
    } catch (error) {
      console.warn('Help answer API unavailable, using local demo answer.', error);
      finishAnswer(buildLocalAnsweredQuestion());
    }
  };

  // Similar Question Suggestion Trigger Logic (Touchpoint 3)
  const getSimilarSuggestion = () => {
    if (dismissedSuggestion) return null;
    const textToSearch = (formTitle + " " + formContent).toLowerCase();
    
    if (textToSearch.includes('报销') || textToSearch.includes('采购') || textToSearch.includes('道具') || textToSearch.includes('发票')) {
      const matchQ = questions.find((q) => q.id === 'help-q-005');
      if (matchQ && isQuestionResolved(matchQ)) {
        return {
          title: matchQ.title,
          answerCount: matchQ.answers.length,
          targetQuestion: matchQ,
        };
      }
    }

    if (textToSearch.includes('加班') || textToSearch.includes('调休') || textToSearch.includes('审批')) {
      const matchQ = questions.find((q) => q.id === 'help-q-004' || q.id === 'help-q-020');
      if (matchQ && isQuestionResolved(matchQ)) {
        return {
          title: matchQ.title,
          answerCount: matchQ.answers.length,
          targetQuestion: matchQ,
        };
      }
    }

    return null;
  };

  const suggestion = getSimilarSuggestion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollRoot = rootRef.current?.closest('[data-help-scroll-root]') as HTMLElement | null;
    scrollRoot?.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  return (
    <div ref={rootRef} className="flex w-full flex-col overflow-x-hidden bg-transparent select-none" id="help-box-root">

        {/* ================= COMPONENT 1: HELPBOX HOME (求助盒子首页) ================= */}
        {view === 'list' && (
          <div className="flex flex-col gap-4 text-left">
            {/* 1. First-day intro */}
              {shouldShowIntro && (
                <div
                  className="bg-[#FAF5FF] border border-[#ECD3FF] rounded-[24px] p-4.5 pr-12 relative overflow-hidden flex flex-col shadow-inner select-none"
                >
                  <div className="absolute top-[-30px] right-[-30px] w-28 h-28 bg-[#5640DA]/12 rounded-full blur-2xl pointer-events-none" />
                  <button
                    type="button"
                    onClick={dismissIntro}
                    aria-label="关闭求助盒子介绍"
                    className="absolute right-3.5 top-3.5 w-6 h-6 rounded-full bg-white/70 border border-[#E9DDFD] text-[#787586] flex items-center justify-center hover:bg-white hover:text-[#5640DA] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </button>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#5640DA]/10 flex items-center justify-center text-xl shrink-0">
                      🛸
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#3c2f94]">同期暖心求助盒子</h3>
                      <p className="text-[11.5px] text-[#5640DA] font-semibold leading-relaxed mt-1">
                        新来什么都能问，匿名提问，同期和同部门的人来帮你。
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* 2. Interactive Navigation Filter Tab Bar + Search Input */}
            <div className="flex flex-col gap-2.5">
              {/* Flexible Search */}
              <div className="relative">
                <input 
                  type="text"
                  placeholder="检索求助关键词、话题或 #标签..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white text-[#1B1C1C] border border-[#E4E2E2] hover:border-[#D6D4CD] rounded-[20px] pl-4 pr-10 py-3 text-xs placeholder:text-[#787586] focus:outline-[#5640DA] focus:bg-white shadow-xs transition-all font-medium"
                  id="help-search-input"
                />
                <div className="absolute right-3.5 top-3.5 text-[#8883A9]">
                  <Search className="h-4 w-4" strokeWidth={2} />
                </div>
              </div>

              {/* Status Tab selectors */}
              <div className="grid grid-cols-3 p-1.5 bg-stone-100/75 rounded-2xl border border-stone-200/20 select-none">
                <button
                  type="button"
                  onClick={() => startTransition(() => setActiveTab('all'))}
                  className={`py-2.5 rounded-xl text-xs font-black transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'all'
                      ? 'bg-white text-[#5640DA] shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                  id="tab-all-questions"
                >
                  全部
                </button>
                <button
                  type="button"
                  onClick={() => startTransition(() => setActiveTab('to-answer'))}
                  className={`py-2.5 rounded-xl text-xs font-black transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'to-answer'
                      ? 'bg-white text-[#845000] shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                  id="tab-to-answer"
                >
                  <span className="inline-flex items-center justify-center gap-1.5">
                    待我回答
                    {hasToAnswerReminder ? (
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          activeTab !== 'to-answer' ? 'bg-[#845000]' : 'bg-transparent'
                        }`}
                      />
                    ) : null}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => startTransition(() => setActiveTab('mine'))}
                  className={`py-2.5 rounded-xl text-xs font-black transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'mine'
                      ? 'bg-white text-[#006C4C] shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                  id="tab-my-posted"
                >
                  我问过的
                </button>
              </div>
            </div>

            {activeHelpReminder ? (
              <div
                className={`shrink-0 rounded-[18px] border px-4 py-3 flex items-center gap-2.5 select-none ${
                  activeHelpReminder.tone === 'answer'
                    ? 'bg-[#FFF8EE] border-[#FFE4C4] text-[#A55A16]'
                    : activeHelpReminder.tone === 'reply'
                      ? 'bg-[#EAFBF3] border-[#A7F3D0]/70 text-[#0B4A3A]'
                      : 'bg-[#F6F4FF] border-[#E6E1F7] text-[#474555]'
                }`}
              >
                <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                  activeHelpReminder.tone === 'answer'
                    ? 'bg-[#FFF3E3] text-[#845000]'
                    : activeHelpReminder.tone === 'reply'
                      ? 'bg-[#DDFBEF] text-[#006C4C]'
                      : 'bg-white text-[#5640DA]'
                }`}>
                  {activeHelpReminder.tone === 'answer' ? (
                    <HepaiIcon name="blessing-wall" className="text-[14px]" />
                  ) : (
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.4} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-black leading-snug">
                    {activeHelpReminder.title}
                  </p>
                  <p className="text-[10.5px] font-semibold leading-relaxed opacity-75 mt-0.5 line-clamp-2">
                    {activeHelpReminder.body}
                  </p>
                </div>
              </div>
            ) : null}

            {/* 3. Primary Add Action button (Component 1 requirement) */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setView('create');
                setDismissedSuggestion(false);
              }}
              className="w-full py-3.5 px-4 rounded-[20px] bg-gradient-to-r from-[#5640DA] to-[#4022C4] text-white hover:brightness-105 transition-all text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_20px_-4px_rgba(86,64,218,0.3)] cursor-pointer select-none"
              id="btn-trigger-anonymous-ask"
            >
              <HepaiIcon name="add" className="text-[16px]" toneClassName="text-white" />
              <span>发起一个求助</span>
            </motion.button>

            {/* 4. Fluid Bento List area */}
            <div className="flex min-h-[220px] flex-col gap-3">
              {filteredQuestions.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#E4E2E2] p-8 text-center text-[#787586] space-y-2 select-none shadow-xs">
                  <span className="text-3xl block">🔍</span>
                  <p className="text-xs font-extrabold text-[#474555]">没有找到求助喔</p>
                  <p className="text-[10px] text-[#787586] leading-relaxed">
                    选择上方其他页签，或点击上方按钮发起一个求助话题吧。
                  </p>
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  return (
                    <div 
                      key={q.id}
                      onClick={() => handleViewDetail(q)}
                      className="group bg-white rounded-[24px] border border-[#E4E2E2] p-[18px] hover:shadow-[0_8px_20px_rgba(100,90,70,0.04)] hover:border-[#DEDCD5] transition-all duration-200 cursor-pointer flex flex-col gap-3.5 relative text-left"
                      id={`question-card-${q.id}`}
                    >
                      {/* Left-top or Right-top state tag (Component 1 requirement: NO department tag!) */}
                      <div className="flex items-center justify-between select-none border-b border-[#FAF9F5] pb-2">
                        {/* Left Status Light with text */}
                        <div className="flex items-center gap-2">
                          {isQuestionResolved(q) ? (
                            <div className="flex items-center gap-1.5 text-[11px] font-black text-[#006C4C] bg-[#EAFBF3] border border-[#A7F3D0]/60 px-2.5 py-0.5 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#006C4C]" />
                              <span>已解决</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-[11px] font-black text-[#845000] bg-[#FFF3E3] border border-[#FFE4C4] px-2.5 py-0.5 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#845000]" />
                              <span>待解答</span>
                            </div>
                          )}
                        </div>

                        <span className="text-[10.5px] text-[#787586] font-bold font-mono">
                          {q.time}
                        </span>
                      </div>

                      {/* Middle: Title + Truncated Content Summary + Tags */}
                      <div className="flex flex-col gap-1.5 select-none">
                        <h4 className="text-[13px] font-extrabold text-[#1B1C1C] leading-snug group-hover:text-[#5640DA] transition-all">
                          {q.title}
                        </h4>
                        
                        {/* 12px light grey status below the title for seeker ("我问过的" tab only show if unanswered and has status) */}
                        {!isQuestionResolved(q) && q.backendStatus && activeTab === 'mine' && (
                          <div className="text-[12px] text-[#787586] font-bold flex items-center gap-1.5 mt-0.5 select-none bg-stone-50 py-1 px-3.5 rounded-full border border-stone-100 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#5640DA]" />
                            <span>
                              {q.backendStatus === 'submitted' && '正在帮你找最合适的同事解答...'}
                              {q.backendStatus === 'dispatched' && `已送达 ${q.dispatchedCount || 12} 位可能知道的同事`}
                              {q.backendStatus === 'expanding' && '正在扩大范围帮你找人...'}
                              {q.backendStatus === 'mentor' && '已请你的带教老师看看'}
                              {q.backendStatus === 'unresolved' && '暂时没找到答案，建议线下问问'}
                            </span>
                          </div>
                        )}

                        <p className="text-[12px] text-[#474555] leading-relaxed line-clamp-2 mt-0.5">
                          {q.content}
                        </p>
                      </div>

                      {/* Display image indicator if uploaded */}
                      {q.imageUrl && (
                        <div className="w-20 h-12 bg-stone-100 rounded-lg overflow-hidden border border-stone-200/50 flex items-center justify-center p-0.5 shrink-0">
                          <img 
                            src={q.imageUrl} 
                            alt="Screenshot" 
                            className="w-full h-full object-cover rounded-md" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 select-none">
                        {q.tags.map((tag, idx) => (
                          <span key={idx} className="text-[10px] bg-[#FAF9F5] text-[#787586] font-extrabold px-2.5 py-0.5 rounded-full border border-[#E4E2E2]">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* 2. Responder View: Soft Correlation Hint */}
                      {q.relevanceHint && (activeTab === 'to-answer' || activeTab === 'all') && (
                        <div className="px-3 py-1.5 bg-[#EAFBF3]/70 rounded-xl border border-dashed border-[#006C4C]/30 flex items-center gap-1.5 text-[11.5px] text-[#006C4C] font-black select-none mt-1">
                          <span className="text-xs">💡</span>
                          <span>{q.relevanceHint}</span>
                        </div>
                      )}

                      {/* Card Footer based on activeTab view */}
                      {activeTab === 'to-answer' ? (
                        <div className="pt-3 border-t border-[#E4E2E2] flex items-center justify-between text-[11.5px]">
                          <span className="text-[#787586] font-black select-none">
                            {getQuestionAuthorLabel(q)}
                          </span>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSkippedQuestions(prev => [...prev, q.id]);
                                toast("已跳过该求助，系统将尝试为您匹配其他方向。");
                              }}
                              className="bg-stone-50 hover:bg-neutral-150 border border-stone-200 text-[#787586] font-black py-1 px-3 rounded-lg text-xs active:scale-97 cursor-pointer transition-all"
                            >
                              跳过
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openAnswerEditor(q);
                              }}
                              className="bg-[#006C4C] hover:bg-[#1A8D68] text-white font-extrabold py-1 px-3.5 rounded-lg text-xs active:scale-97 cursor-pointer transition-all flex items-center gap-0.5 shadow-sm"
                            >
                              我来答
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-[#E4E2E2] flex items-center justify-between text-[11.5px] font-semibold text-[#787586]">
                          <div className="flex items-center gap-2">
                            <button 
                              type="button"
                              onClick={(e) => handleLikeQuestion(q.id, e)}
                              className={`flex items-center gap-1 py-1 px-2.5 rounded-full border cursor-pointer transition-all select-none ${
                                q.hasLiked 
                                  ? 'bg-indigo-50 border-indigo-200 text-[#5640DA] font-extrabold scale-102' 
                                  : 'bg-[#FAF9F5] border-[#E4E2E2] hover:bg-white text-[#787586]'
                              }`}
                            >
                              <ThumbsUp className={`w-3 h-3 ${q.hasLiked ? 'fill-[#5640DA] text-[#5640DA]' : ''}`} />
                              <span>{getQuestionAuthorLabel(q)} · {q.likes} 有帮助</span>
                            </button>
                          </div>

                          <span className="text-[11.5px] font-black text-[#5640DA] flex items-center gap-0.5 group-hover:translate-x-0.5 transition-all select-none">
                            {isQuestionResolved(q) ? '查看解答' : '查看详情'}
                            <HepaiIcon name="enter" className="text-[14px]" toneClassName="text-[#5640DA]" />
                          </span>
                        </div>
                      )}

                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ================= COMPONENT 2: HELPBOX CREATESHEET (提问编辑页) ================= */}
        {view === 'create' && (
          <div className="flex flex-col gap-4 text-left">
            {/* Header navigator */}
            <div className="flex items-center justify-between border-b border-[#E4E2E2] pb-3 select-none">
              <button 
                type="button"
                onClick={() => setView('list')}
                className="flex items-center gap-1.5 text-xs font-black text-[#787586] hover:text-[#474555] cursor-pointer"
              >
                <HepaiIcon name="back" className="text-[16px]" />
                返回
              </button>
            </div>

            {/* Identity selector */}
            <div className="bg-white border border-[#E4E2E2] rounded-[22px] p-4 shadow-xs select-none">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h4 className="text-xs font-black text-[#1B1C1C]">求助身份</h4>
                  <p className="text-[10.5px] text-[#787586] font-semibold mt-1">
                    可以匿名，也可以实名，发起前由你决定。
                  </p>
                </div>
                <span className="text-[10px] font-black text-[#5640DA] bg-[#E4DFFF] px-2.5 py-1 rounded-full">
                  {questionIsAnonymous ? '匿名' : '实名'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setQuestionIsAnonymous(true)}
                  className={`rounded-[16px] border px-3 py-3 text-left transition-all ${
                    questionIsAnonymous
                      ? 'bg-[#E6FDF9] border-[#A7F3D0] text-[#0B4A3A] shadow-xs'
                      : 'bg-[#FAF9F5] border-[#E4E2E2] text-[#787586] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11.5px] font-black">
                      <HepaiIcon name="anonymous" className="text-[14px]" />
                      匿名求助
                    </span>
                    {questionIsAnonymous && <HepaiIcon name="join" className="text-[14px]" toneClassName="text-[#006C4C]" />}
                  </div>
                  <p className="mt-1.5 text-[10px] font-semibold leading-relaxed opacity-75">
                    不显示姓名与部门。
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setQuestionIsAnonymous(false)}
                  className={`rounded-[16px] border px-3 py-3 text-left transition-all ${
                    !questionIsAnonymous
                      ? 'bg-[#E4DFFF] border-[#DCD7FF] text-[#5D4BE8] shadow-xs'
                      : 'bg-[#FAF9F5] border-[#E4E2E2] text-[#787586] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11.5px] font-black">
                      <HepaiIcon name="verified" className="text-[14px]" />
                      实名求助
                    </span>
                    {!questionIsAnonymous && <HepaiIcon name="join" className="text-[14px]" toneClassName="text-[#5640DA]" />}
                  </div>
                  <p className="mt-1.5 text-[10px] font-semibold leading-relaxed opacity-75">
                    显示姓名与部门。
                  </p>
                </button>
              </div>
            </div>

            {/* Editor form card */}
            <form onSubmit={handlePublishQuestion} className="bg-white rounded-[24px] border border-[#E4E2E2] p-5 shadow-xs space-y-4">
              {canUsePublishDemo ? (
                <button
                  type="button"
                  onClick={applyDemoPrefill}
                  className="w-full rounded-xl border border-dashed border-[#DCD7FF] bg-[#F7F4FF] px-3 py-2 text-left text-[10.5px] font-bold text-[#5640DA] transition-colors hover:bg-[#E4DFFF]/60"
                >
                  演示示例：晚上剪片没提审批算加班吗（点我填入）
                </button>
              ) : (
                <p className="rounded-xl border border-dashed border-[#E4E2E2] bg-[#FAF9F5] px-3 py-2 text-[10.5px] font-semibold leading-relaxed text-[#787586]">
                  发布演示示例将在入职第 {HELP_DEMO_PUBLISH_DAY} 天开放；当前可先浏览「全部」里的同期提问。
                </p>
              )}

              {/* Optional brief title summary */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#787586] tracking-wider block">
                  问题概述（不超过20字）
                </label>
                <input 
                  type="text"
                  placeholder="一句话简述，如「B栋下午网速经常波动」"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value.slice(0, 20))}
                  className="w-full bg-[#FBF9F8]/50 border border-[#E4E2E2] hover:border-[#D6D4CD] focus:border-[#5640DA] focus:bg-white rounded-xl px-3 py-2.5 text-xs focus:outline-none transition-all font-semibold text-[#1B1C1C]"
                  id="input-form-title"
                />
              </div>

              {/* Input Area (Component 2 requirements) */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center select-none">
                  <label className="text-[11px] font-black text-[#787586] tracking-wider block">
                    请你详细描述 *
                  </label>
                  <span className="text-[10px] font-bold text-[#787586]">
                    {formContent.length}/200
                  </span>
                </div>
                
                <textarea 
                  required
                  rows={4}
                  maxLength={200}
                  placeholder="遇到什么了？说说看..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full bg-[#FBF9F8]/50 border border-[#E4E2E2] hover:border-[#D6D4CD] focus:border-[#5640DA] focus:bg-white rounded-xl px-3.5 py-3 text-xs focus:outline-none transition-all font-semibold text-[#1B1C1C] resize-none leading-relaxed"
                  id="textarea-form-content"
                />

                {/* Simulate adding mock graphic (Component 2 requirements) */}
                <div className="flex items-center gap-2 pt-1 pt-0.5">
                  <button
                    type="button"
                    onClick={handleFakeImageUpload}
                    className="py-1 px-3 border border-dashed border-[#E4E2E2] hover:border-[#8C7DF5] rounded-lg text-[10.5px] font-black text-[#787586] hover:text-[#5640DA] active:scale-97 select-none transition-all flex items-center gap-1 cursor-pointer bg-white"
                    id="btn-fake-image-upload"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>+ 加张图</span>
                  </button>

                  {attachedImage && (
                    <div className="flex items-center gap-1.5 bg-[#FAF9F5] py-0.5 px-1.5 rounded-md border border-[#E4E2E2]">
                      <span className="text-[9px] font-bold text-[#006C4C] truncate max-w-28">图片上传已就绪</span>
                      <button 
                        type="button"
                        onClick={() => setAttachedImage(null)}
                        className="text-rose-500 font-bold hover:text-rose-600 text-xs px-0.5 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Similar Question Live Suggestion (Touchpoint 3) — reserved height avoids layout jump */}
              <div className={canUsePublishDemo && !dismissedSuggestion ? 'min-h-[92px]' : undefined}>
                {suggestion ? (
                  <div className="bg-[#EAFBF3]/95 border border-[#006C4C]/30 rounded-[18px] p-4 space-y-2 shadow-xs select-none">
                    <p className="text-[12px] font-bold text-[#006C4C] leading-relaxed">
                      🔍 类似问题 <span className="underline decoration-[#006C4C] font-extrabold text-[#0B4A3A]">『{suggestion.title}』</span> 已有 {suggestion.answerCount} 个回答，先看看？
                    </p>
                    <div className="flex gap-4.5 text-[11.5px] font-extrabold">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedQuestion(suggestion.targetQuestion);
                          setView('detail');
                        }}
                        className="text-[#5640DA] hover:text-[#4022C4] transition-colors underline cursor-pointer"
                      >
                        去看看
                      </button>
                      <button
                        type="button"
                        onClick={() => setDismissedSuggestion(true)}
                        className="text-[#787586] hover:text-[#474555] transition-colors cursor-pointer"
                      >
                        继续提问
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Leaning Leaning Capsules (Component 2 requirements) */}
              <div className="space-y-2 pt-2 border-t border-dashed border-[#F1EFEB]">
                <div className="flex flex-col gap-0.5 select-none">
                  <span className="text-[11px] font-black text-[#474555]">这个问题更偏：</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 bg-[#F1EFEB] p-1 rounded-xl" id="radio-capsules-group">
                  <button
                    type="button"
                    onClick={() => setFormLeaning('life')}
                    className={`py-2 rounded-lg text-xs font-black transition-all outline-none cursor-pointer flex justify-center items-center gap-1 ${
                      formLeaning === 'life'
                        ? 'bg-[#EAFBF3] text-[#006C4C] shadow-xs ring-1 ring-[#006C4C]/30'
                        : 'text-[#787586] hover:text-[#474555]'
                    }`}
                  >
                    <span>偏生活</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormLeaning('work')}
                    className={`py-2 rounded-lg text-xs font-black transition-all outline-none cursor-pointer flex justify-center items-center gap-1 ${
                      formLeaning === 'work'
                        ? 'bg-[#FAF5FF] text-[#5640DA] shadow-xs ring-1 ring-[#5640DA]/30'
                        : 'text-[#787586] hover:text-[#474555]'
                    }`}
                  >
                    <span>偏工作</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormLeaning('uncertain')}
                    className={`py-2 rounded-lg text-xs font-black transition-all outline-none cursor-pointer flex justify-center items-center gap-1 ${
                      formLeaning === 'uncertain'
                        ? 'bg-white text-[#845000] shadow-xs ring-1 ring-[#845000]/30'
                        : 'text-[#787586] hover:text-[#474555]'
                    }`}
                  >
                    <span>不确定</span>
                  </button>
                </div>

              </div>

              {/* Form trigger submission */}
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-[16px] bg-[#5640DA] hover:bg-[#705CF4] text-white font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed select-none shadow-[0_6px_16px_rgba(86,64,218,0.25)]"
                id="btn-confirm-publish-anonymous"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>正在送出...</span>
                  </>
                ) : (
                  <>
                    <span>立即发布</span>
                  </>
                )}
              </motion.button>

            </form>
          </div>
        )}

        {view === 'submitted' && (
          <div className="flex min-h-[560px] flex-col items-center px-6 pt-24 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#DED8FF] bg-[#F6F4FF] text-[#5640DA]">
              <HepaiIcon name="verified" className="text-[28px]" />
            </div>
            <h3 className="text-[18px] font-black tracking-tight text-[#1B1C1C]">
              问题已提交
            </h3>
            <p className="mt-3 max-w-[280px] text-[14px] font-semibold leading-relaxed text-[#787586]">
              请等待带教或同期进行回答
            </p>
            <button
              type="button"
              onClick={() => setView('list')}
              className="mt-8 inline-flex min-w-[168px] items-center justify-center rounded-[16px] bg-[#5640DA] px-6 py-3 text-[13.5px] font-black text-white shadow-[0_8px_20px_rgba(86,64,218,0.22)] transition hover:brightness-105 active:scale-[0.98]"
            >
              返回求助盒子
            </button>
          </div>
        )}

        {/* ================= COMPONENT 3: HELPBOX DETAIL (收到回答详情页) ================= */}
        {view === 'detail' && selectedQuestion && (
          <div className="flex flex-col gap-4.5 text-left">
            {/* Header navigations */}
            <div className="flex items-center justify-between border-b border-[#E4E2E2] pb-3 select-none">
              <button 
                type="button"
                onClick={() => setView('list')}
                className="flex items-center gap-1.5 text-xs font-black text-[#787586] hover:text-[#474555] cursor-pointer"
              >
                <HepaiIcon name="back" className="text-[16px]" />
                返回
              </button>
            </div>

            {/* Component 3 Section 1: Question read-only Container block */}
            <div 
              className="bg-white rounded-[24px] border border-[#E4E2E2] p-5 shadow-xs flex flex-col gap-3 text-left relative"
              id="detail-seeker-question-block"
            >
              {/* Seeker Info Metadata row (Strict absolute seeker anonymity applied) */}
              <div className="flex items-center justify-between select-none">
                <div className="flex items-center gap-2">
                  {isAnonymousQuestion(selectedQuestion)
                    ? <AnonymousAvatar size="sm" />
                    : <RealAvatar value={selectedQuestion.author || '同'} />}
                  <div>
                    <h5 className="text-[11.5px] font-extrabold text-[#474555]">
                      {getQuestionAuthorLabel(selectedQuestion)}
                    </h5>
                    {getQuestionDepartmentLabel(selectedQuestion) && (
                      <span className="text-[9px] font-black text-[#5640DA] bg-[#5640DA]/10 px-1.5 py-0.5 rounded-md mt-0.5 block w-fit">
                        {getQuestionDepartmentLabel(selectedQuestion)}
                      </span>
                    )}
                  </div>
                </div>

                <span className="text-[10.5px] text-[#787586] font-mono font-semibold">
                  {selectedQuestion.time}
                </span>
              </div>

              {/* Title & Body content */}
              <div className="flex flex-col gap-1.5">
                <h3 className="text-sm font-black text-[#1B1C1C]">
                  {selectedQuestion.title}
                </h3>
                <p className="text-[12px] text-[#474555] leading-relaxed bg-[#FAF9F5] p-3 rounded-xl border border-[#E4E2E2]/60">
                  {selectedQuestion.content}
                </p>
              </div>

              {/* Show picture preview if available */}
              {selectedQuestion.imageUrl && (
                <div className="w-full h-36 bg-stone-50 rounded-xl overflow-hidden border border-[#E4E2E2] flex items-center justify-center select-none pt-0.5">
                  <img 
                    src={selectedQuestion.imageUrl} 
                    alt="Problem attachment Screenshot" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              {/* Tags panel */}
              <div className="flex flex-wrap gap-1 select-none">
                {selectedQuestion.tags.map((tag, idx) => (
                  <span key={idx} className="text-[9.5px] bg-[#FAF9F5] text-[#787586] font-extrabold px-2.5 py-0.5 rounded-full border border-[#E4E2E2]">
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Component 3 footer count badge: 「已收到 N 个回答」 */}
              <div className="pt-3.5 border-t border-[#E4E2E2] flex items-center justify-between">
                <div className="px-3 py-1 bg-[#5640DA]/10 text-[#5640DA] rounded-full text-[11px] font-black flex items-center gap-1.5 select-none animate-pulse">
                  <HepaiIcon name="peer-circle" className="text-[14px]" />
                  <span>已收到 {selectedQuestion.answers.length} 个回答</span>
                </div>

                {/* Self Interaction thumb up */}
                <button 
                  type="button"
                  onClick={() => handleLikeQuestion(selectedQuestion.id)}
                  className={`flex items-center gap-1.5 text-[11px] font-black py-1 px-3.5 rounded-full border cursor-pointer transition-all select-none ${
                    selectedQuestion.hasLiked 
                      ? 'bg-[#E4DFFF] border-[#DCD7FF] text-[#5640DA]' 
                      : 'bg-white border-[#E4E2E2] text-[#787586] hover:text-[#474555]'
                  }`}
                  id="btn-detail-question-like"
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${selectedQuestion.hasLiked ? 'fill-[#5640DA] text-[#5640DA]' : ''}`} />
                  <span>我也想知道</span>
                </button>
              </div>
            </div>

            {/* Answer Feed panel */}
            <div className="flex flex-col gap-3">
              <span className="text-[10.5px] font-black text-[#474555] block px-1 tracking-widest uppercase select-none">
                带教或同期的回答
              </span>

              {selectedQuestion.answers.length === 0 ? (
                /* Unanswered block */
                <div className="bg-[#FFFDF9] border border-[#FFE4C4]/50 rounded-[24px] p-6 text-center text-amber-900 space-y-3 relative overflow-hidden select-none shadow-xs">
                  <div className="absolute top-0 right-0 w-14 h-14 bg-amber-200/10 rounded-full blur-xl pointer-events-none" />
                  <span className="text-3xl block">⏳</span>
                  <div className="flex flex-col gap-1">
                    <h4 className="text-xs font-black text-[#845000]">正在派单或等待认领中</h4>
                    <p className="text-[10px] text-[#787586] leading-relaxed">
                      该匿名求助已通过钉钉网关系统实时分发给对应的本组带教与高阶新同。估计很快就有答复，稍后注意在“我问过的”查看解答提醒哦！
                    </p>
                  </div>
                </div>
              ) : (
                /* Loop Answers (Component 3 requirements) */
                selectedQuestion.answers.map((ans) => {
                  return (
                    <div 
                      key={ans.id}
                      className="bg-white rounded-[24px] border border-[#E4E2E2] p-5 shadow-xs flex flex-col gap-4 relative text-left"
                      id={`answer-item-${ans.id}`}
                    >
                      {/* Replier Information Header: 
                          - Anonymous displays 「匿名同事」
                          - Real displays Avatar, Name, Department */}
                      <div className="flex items-center justify-between select-none border-b border-[#FAF9F5] pb-2.5">
                        <div className="flex items-center gap-2.5">
                          {ans.isAnonymous ? <AnonymousAvatar /> : <RealAvatar value={ans.avatar || ans.author} />}
                          <div>
                            <h4 className="text-xs font-black text-[#1B1C1C]">
                              {ans.isAnonymous ? '匿名同事' : ans.author}
                            </h4>
                            
                            {!ans.isAnonymous && ans.department && (
                              <span className="text-[9px] font-black text-[#5640DA] bg-[#5640DA]/10 px-1.5 py-0.5 rounded-md mt-0.5 block w-fit">
                                {ans.department}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="text-[10px] text-[#787586] font-bold font-mono">
                          {ans.time}
                        </span>
                      </div>

                      {/* Replier Body content */}
                      <p className="text-[12px] text-[#474555] leading-relaxed bg-[#FCFAF7] p-3.5 rounded-xl border border-[#E4E2E2]/60 font-semibold">
                        {ans.content}
                      </p>

                      {/* Replier Interaction Button row (Component 3 requirement) */}
                      <div className="flex items-center gap-2 select-none justify-between pt-1">
                        {/* Vote Button */}
                        <button 
                          type="button"
                          onClick={() => handleLikeAnswer(ans.id)}
                          className={`py-1 px-3 border rounded-full text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all select-none ${
                            ans.hasLiked
                              ? 'bg-[#EAFBF3] border-[#A7F3D0]/60 text-[#006C4C]'
                              : 'bg-white border-[#E4E2E2] text-[#787586] hover:text-[#474555]'
                          }`}
                          id={`btn-like-answer-${ans.id}`}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${ans.hasLiked ? 'fill-[#006C4C] text-[#006C4C]' : ''}`} />
                          <span>{ans.likes} 有帮助</span>
                        </button>

                        {/* Add DT Friend button - ONLY for Real-Name answerers */}
                        {!ans.isAnonymous && (
                          <button
                            type="button"
                            onClick={() => handleAddDingTalkFriend(ans.author)}
                            className="py-1 px-3.5 bg-[#FAF9F5] border border-[#E4E2E2] hover:bg-indigo-50 hover:text-[#5640DA] text-[10.5px] font-extrabold text-[#787586] rounded-full select-none transition-all cursor-pointer flex items-center gap-1"
                            id={`btn-add-friend-${ans.id}`}
                          >
                            <HepaiIcon name="greet" className="text-[12px]" toneClassName="text-white" />
                            <span>+ 加 TA 钉钉好友</span>
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>
        )}

        {/* ================= COMPONENT 4: HELPBOX ANSWER EDIT (回答编辑页) ================= */}
        {view === 'answer-edit' && selectedQuestion && (
          <div className="flex flex-col gap-4 text-left font-sans">
            {/* Header navigator */}
            <div className="flex items-center justify-between border-b border-[#E4E2E2] pb-3 select-none">
              <button 
                type="button"
                onClick={() => setView('list')}
                className="flex items-center gap-1.5 text-xs font-black text-[#787586] hover:text-[#474555] cursor-pointer"
                id="btn-answer-edit-back"
              >
                <HepaiIcon name="back" className="text-[16px]" />
                <span>返回待答列表</span>
              </button>
              <span className="text-xs font-black text-[#474555]">提供解答支持</span>
            </div>

            {/* Read-only Question Summary Card */}
            <div className="bg-[#FAF9F5] rounded-[24px] border border-[#E4E2E2] p-4.5 flex flex-col gap-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#845000] bg-[#FFF3E3] px-2.5 py-0.5 rounded-full w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-[#845000]" />
                <span>待解答求助</span>
              </div>
              <div>
                <h4 className="text-[12.5px] font-black text-[#1B1C1C] leading-snug">
                  {selectedQuestion.title}
                </h4>
                <p className="text-[11.5px] text-[#474555] mt-1 italic line-clamp-3 leading-relaxed">
                  “ {selectedQuestion.content} ”
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {selectedQuestion.tags.map((tag, idx) => (
                  <span key={idx} className="text-[9px] bg-white text-[#787586] font-extrabold px-2.5 py-0.5 rounded-full border border-[#E4E2E2]">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Writing Form */}
            <form onSubmit={handlePublishAnswer} className="flex-grow flex flex-col gap-4" id="form-publish-answer">
              <button
                type="button"
                onClick={() => {
                  if (!selectedQuestion) return;
                  setAnswerContent(
                    buildDemoAnswerDraft(
                      selectedQuestion.id,
                      selectedQuestion.title,
                      selectedQuestion.content,
                      selectedQuestion.leaning,
                    ),
                  );
                }}
                className="w-full rounded-xl border border-dashed border-[#A7F3D0] bg-[#EAFBF3]/70 px-3 py-2 text-left text-[10.5px] font-bold text-[#006C4C] transition-colors hover:bg-[#EAFBF3]"
              >
                演示参考：填入制度口径解答（可修改后提交）
              </button>

              {/* Write Text Area */}
              <div className="bg-white rounded-[24px] border border-[#E4E2E2] p-4.5 flex flex-col gap-2 shadow-xs">
                <label className="text-xs font-black text-[#1B1C1C] flex items-center justify-between select-none">
                  <span>我的回答</span>
                  <span className={`text-[10.5px] font-mono ${answerContent.length > 480 ? 'text-red-500 font-extrabold animate-pulse' : 'text-[#787586] font-bold'}`}>
                    {answerContent.length}/500
                  </span>
                </label>
                <textarea
                  value={answerContent}
                  onChange={(e) => {
                    if (e.target.value.length <= 500) {
                      setAnswerContent(e.target.value);
                    }
                  }}
                  placeholder="新同学需要你的温暖。提供具体清晰的经验技巧、位置路径或业务操作规范推荐，保持客观温暖哦！"
                  rows={6}
                  maxLength={500}
                  className="w-full bg-[#FCFAF7]/50 rounded-[18px] p-3 text-xs text-[#1B1C1C] placeholder:text-[#787586] border border-[#E4E2E2] focus:border-[#5640DA] focus:outline-none focus:bg-white resize-none leading-relaxed transition-all font-semibold"
                  id="input-answer-content"
                />
              </div>

              {/* Identity Preferences Block */}
              <div className="bg-white rounded-[24px] border border-[#E4E2E2] p-4.5 flex flex-col gap-3 shadow-xs">
                <label className="text-xs font-black text-[#1B1C1C] block select-none">
                  发布身份偏好
                </label>

                {/* Identity selector */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAnswerIsAnonymous(false)}
                    className={`py-3 px-4 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all select-none ${
                      !answerIsAnonymous
                        ? 'bg-emerald-50/50 border-[#006C4C] text-[#006C4C] font-black shadow-xs'
                        : 'bg-[#FAF9F5] border-[#E4E2E2] text-[#787586] font-bold hover:bg-white'
                    }`}
                    id="btn-identity-real"
                  >
                    <HepaiIcon name="verified" className="text-[18px]" />
                    <span className="text-xs">实名回答 (默认)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnswerIsAnonymous(true)}
                    className={`py-3 px-4 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all select-none ${
                      answerIsAnonymous
                        ? 'bg-amber-50/50 border-[#845000] text-[#845000] font-black shadow-xs'
                        : 'bg-[#FAF9F5] border-[#E4E2E2] text-[#787586] font-bold hover:bg-white'
                    }`}
                    id="btn-identity-anonymous"
                  >
                    <HepaiIcon name="anonymous" className="text-[18px]" />
                    <span className="text-xs">匿名解答</span>
                  </button>
                </div>

                {/* Subtext description based on selection */}
                <p className="text-[10px] text-[#787586] leading-normal font-semibold mt-1">
                  {!answerIsAnonymous
                    ? '实名回答会显示你的姓名与部门，适合给出明确路径。'
                    : '匿名回答会隐去你的姓名与部门，只显示“匿名同事”。'}
                </p>
              </div>

              {/* Submit / Action buttons */}
              <div className="flex gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className="flex-1 py-3 text-xs font-black text-[#787586] bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl cursor-pointer active:scale-98 transition-all"
                  id="btn-answer-cancel"
                >
                  放弃解答
                </button>
                <button
                  type="submit"
                  disabled={!answerContent.trim()}
                  className={`flex-1 py-3 text-xs font-black rounded-xl text-white active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer ${
                    answerContent.trim()
                      ? 'bg-gradient-to-r from-[#006C4C] to-[#168E6A] hover:brightness-105'
                      : 'bg-stone-300 opacity-60 cursor-not-allowed'
                  }`}
                  id="btn-answer-submit"
                >
                  <span>确认提交解答</span>
                </button>
              </div>
            </form>
          </div>
        )}

    </div>
  );
}
