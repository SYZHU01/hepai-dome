import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Calendar, Eye, EyeOff, Smile, Image, Trash2, 
  Download, User, Heart, CornerDownRight,
  FileDown, LogOut
} from 'lucide-react';
import MemoirMoments, { INITIAL_MOMENTS } from './MemoirMoments';
import MemoirBlessing, { INITIAL_ME_BLESSINGS } from './MemoirBlessing';
import MemoirScrollExportPoster from './MemoirScrollExportPoster';
import { INTEREST_TAGS } from './InterestTagsPage';
import BrandLogo from './BrandLogo';
import HepaiIcon from './HepaiIcon';
import { downloadDataUrl, exportMemoirScrollImage } from '../utils/exportMemoirScrollImage';
import type { ConnectedPeer } from '../types';

// Define TS Types for our 90-Day Memoir items
interface MemoirModuleProps {
  toast: (msg: string) => void;
  onboardingDays: number;
  connectedPeers: ConnectedPeer[];
  selectedInterestTags: string[];
  onUpdateInterestTags: (selectedTags: string[]) => void;
  isEmotionEntryHidden: boolean;
  onToggleEmotionEntryHidden: (nextValue: boolean) => void;
  isDepartmentScopeLimited: boolean;
  onToggleDepartmentScope: (nextValue: boolean) => void;
  isMemoirPeerOnly: boolean;
  onToggleMemoirPeerOnly: (nextValue: boolean) => void;
  cardFrequency: 'daily' | 'twice-weekly' | 'pause-7-days';
  onUpdateCardFrequency: (nextValue: 'daily' | 'twice-weekly' | 'pause-7-days') => void;
  isCareSignalClosed: boolean;
  onToggleCareSignalClosed: (nextValue: boolean) => void;
  onExportMyData: () => void;
  onDeleteAccount: () => void;
}

const MEMOIR_COVERS = [
  'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=800&q=80', // cozy desk
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80', // sunlit beach
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80', // green plants
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80'  // abstract warm art
];

type MemoirSubView = 'settings-entry' | 'onboarding-1' | 'onboarding-2' | 'overview' | 'peer-wall' | 'moments-timeline' | 'blessings-wall';
type MemoirSheet = 'footprint' | 'emotion' | null;

const MEMOIR_FOOTPRINT_RECORDS = [
  { id: 'fp-g-01', type: 'greeting', day: 3, title: '给伟杰打了个招呼', detail: '从桌游和咖啡聊起，后来一起约过一次午饭。' },
  { id: 'fp-g-02', type: 'greeting', day: 5, title: '和陈工互相认识', detail: '技术中心，同期里的第一个实名连接。' },
  { id: 'fp-g-03', type: 'greeting', day: 8, title: '给林师姐发了问候', detail: '请她推荐了设计中心附近的安静工位。' },
  { id: 'fp-g-04', type: 'greeting', day: 12, title: '认识一位喜欢 Livehouse 的同期', detail: '匿名相遇，后来在兴趣标签里又遇到一次。' },
  { id: 'fp-g-05', type: 'greeting', day: 14, title: '和杨工聊了上线节奏', detail: '一次很短的打招呼，但后来帮你补了一份流程说明。' },
  { id: 'fp-g-06', type: 'greeting', day: 18, title: '给同组新人留了句鼓励', detail: '对方只看到你的实名身份。' },
  { id: 'fp-g-07', type: 'greeting', day: 22, title: '和猫狗双全的同期打招呼', detail: '话题从宠物开始，没有继续追问部门细节。' },
  { id: 'fp-g-08', type: 'greeting', day: 27, title: '给产品方向同期发了问候', detail: '约定下次评审前互相提醒一下。' },
  { id: 'fp-g-09', type: 'greeting', day: 31, title: '和运营中心同期建立连接', detail: '聊到新人第一月最容易卡住的事。' },
  { id: 'fp-g-10', type: 'greeting', day: 36, title: '给一位桌游搭子打招呼', detail: '没有暴露小组，只保留兴趣交集。' },
  { id: 'fp-g-11', type: 'greeting', day: 43, title: '给安全助手群里的同期留言', detail: '一句简短感谢，被对方收藏进祝福页。' },
  { id: 'fp-g-12', type: 'greeting', day: 51, title: '和周五分享会的同期互相认识', detail: '来自不同业务中心。' },
  { id: 'fp-g-13', type: 'greeting', day: 62, title: '给午睡爱好者发了问候', detail: '你们都把午休写进了兴趣标签。' },
  { id: 'fp-g-14', type: 'greeting', day: 72, title: '和攀岩兴趣同期建立连接', detail: '约定以后有空再看，不做催促。' },
  { id: 'fp-g-15', type: 'greeting', day: 81, title: '给一位匿名同期留了温和问候', detail: '对方仍保持匿名，只留下这次相遇。' },
  { id: 'fp-h-01', type: 'help', day: 10, title: '回答了入职材料的问题', detail: '你把自己踩过的坑写成了两句清楚说明。' },
  { id: 'fp-h-02', type: 'help', day: 24, title: '求助过报销流程', detail: '带教和同期各补了一段经验。' },
  { id: 'fp-h-03', type: 'help', day: 45, title: '帮同期定位会议室预约问题', detail: '一次简短回复，让对方少绕了半小时。' },
  { id: 'fp-h-04', type: 'help', day: 69, title: '提问过跨部门协作口径', detail: '收到一条来自组织发展方向的回答。' },
  { id: 'fp-d-01', type: 'dining', day: 4, title: '3号餐厅「生煎房」拼桌', detail: '第一次用餐补券，和 3 位同期坐到了一桌。' },
  { id: 'fp-d-02', type: 'dining', day: 16, title: '园区B座负一楼轻食', detail: '用“找和·拍拼桌的”对上暗号。' },
  { id: 'fp-d-03', type: 'dining', day: 28, title: '附近商圈餐厅拼桌', detail: '匿名组局，到点直接去就好。' },
  { id: 'fp-d-04', type: 'dining', day: 39, title: '茶水间临时午餐局', detail: '一场很轻的同步，没有拉群打扰。' },
  { id: 'fp-d-05', type: 'dining', day: 56, title: '周五下班前简餐', detail: '几个人都说这周有点累。' },
  { id: 'fp-d-06', type: 'dining', day: 76, title: '转正前的小饭局', detail: '大家聊到这 90 天最难忘的一次帮忙。' },
] as const;

const EMOTION_LABEL_META = {
  充电中: { color: '#12B886', canHide: false },
  在路上: { color: '#F6B700', canHide: false },
  有点累: { color: '#FF7A1A', canHide: true },
  想躲一会儿: { color: '#4D9CF6', canHide: true },
  不想说: { color: '#9AA3B2', canHide: true },
} as const;

const WORKDAY_EMOTION_LABELS = [
  '充电中',
  '在路上',
  '充电中',
  '有点累',
  '想躲一会儿',
  '在路上',
  '充电中',
  '不想说',
  '有点累',
  '充电中',
  '在路上',
] as const;

const getCycleWeekday = (day: number) => ((Math.max(day, 1) - 1) % 7) + 1;
const isWorkday = (day: number) => getCycleWeekday(day) <= 5;

const buildMemoirEmotionRecords = () => {
  const records: Array<{
    id: string;
    day: number;
    date: string;
    label: keyof typeof EMOTION_LABEL_META;
    value: number;
    color: string;
    canHide?: boolean;
  }> = [];

  for (let day = 1; day <= 90; day += 1) {
    if (!isWorkday(day)) continue;
    const label = WORKDAY_EMOTION_LABELS[(day - 1) % WORKDAY_EMOTION_LABELS.length];
    const meta = EMOTION_LABEL_META[label];
    records.push({
      id: `em-${String(records.length + 1).padStart(2, '0')}`,
      day,
      date: `D${day}`,
      label,
      value: 3,
      color: meta.color,
      ...(meta.canHide ? { canHide: true } : {}),
    });
  }

  return records;
};

const MEMOIR_EMOTION_RECORDS = buildMemoirEmotionRecords();

const DEPARTMENT_SEGMENTS = [
  { id: 'ops', label: '运营中心', shortLabel: '运营', count: 17, percent: 40, color: '#F6B700' },
  { id: 'tech', label: '技术中心', shortLabel: '技术', count: 12, percent: 30, color: '#5640DA' },
  { id: 'hr', label: 'HR 中心', shortLabel: 'HR', count: 6, percent: 15, color: '#34D399' },
  { id: 'design', label: '设计中心', shortLabel: '设计', count: 7, percent: 15, color: '#FB7185' },
] as const;

function ToggleSwitch({
  id,
  checked,
  onChange,
  ariaLabel,
}: {
  id: string;
  checked: boolean;
  onChange: (nextValue: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <label
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-[2.5px] transition-all duration-200 ease-out active:scale-[0.97] ${
        checked
          ? 'bg-[#5640DA] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.24),0_3px_10px_rgba(86,64,218,0.14)]'
          : 'bg-[#E9EBF1] shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]'
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="sr-only focus:outline-none"
        aria-label={ariaLabel}
      />
      <span
        className={`h-[19px] w-[19px] rounded-full bg-white shadow-[0_2px_6px_rgba(15,23,42,0.16)] transition-transform duration-200 ease-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </label>
  );
}

export default function MemoirModule({
  toast,
  onboardingDays,
  connectedPeers,
  selectedInterestTags,
  onUpdateInterestTags,
  isEmotionEntryHidden,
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
}: MemoirModuleProps) {
  // Navigation Flow State inside Memoir module.
  const [subView, setSubView] = useState<MemoirSubView>('settings-entry');
  const memoirContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const container = memoirContainerRef.current;
      if (!container) return;

      let scrollParent: HTMLElement | null = container.parentElement;
      while (scrollParent) {
        const { overflowY } = window.getComputedStyle(scrollParent);
        if (overflowY === 'auto' || overflowY === 'scroll') {
          scrollParent.scrollTo({ top: 0 });
          return;
        }
        scrollParent = scrollParent.parentElement;
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [subView]);

  const [isPrivacyNoteOpen, setIsPrivacyNoteOpen] = useState(false);

  // Overview custom states
  const [activeCoverIdx, setActiveCoverIdx] = useState(0);
  const [wishes, setWishes] = useState([
    { id: 'w-1', text: '“转正答辩加油呀！看好你的数据洞察力！”', rotate: -3, color: 'bg-[#FFF9E6] border-[#FFE9A3]' },
    { id: 'w-2', text: '“谢谢你上次指出了我们系统的漏斗Bug，超靠谱！”', rotate: 2, color: 'bg-[#F2F9F3] border-[#C8EBC9]' },
    { id: 'w-3', text: '“遇见你真是太温暖啦，期待未来一起发光发热！”', rotate: -1.5, color: 'bg-[#F6F5FF] border-[#DDD9FF]' }
  ]);
  const [deletedCards, setDeletedCards] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<MemoirSheet>(null);
  const [hiddenFootprintIds, setHiddenFootprintIds] = useState<string[]>([]);
  const [hiddenEmotionIds, setHiddenEmotionIds] = useState<string[]>([]);
  const [activeDeptTooltip, setActiveDeptTooltip] = useState<string | null>(null);
  const [isAlumniVolunteer, setIsAlumniVolunteer] = useState(false);
  const [isInterestLibraryOpen, setIsInterestLibraryOpen] = useState(false);
  const [isCustomInterestOpen, setIsCustomInterestOpen] = useState(false);
  const [customInterestInput, setCustomInterestInput] = useState('');
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [showExportPreview, setShowExportPreview] = useState(false);
  const exportPosterRef = useRef<HTMLDivElement>(null);
  const isMemoirFinalized = onboardingDays >= 90;
  const onboardingIntroTitle = isMemoirFinalized ? '恭喜转正，亲爱的同期伙伴！' : '亲爱的同期伙伴：';
  const onboardingIntroCopy = isMemoirFinalized
    ? '“这 90 天的相遇与成长，现已正式为你装订成册。要不要一起翻翻？”'
    : '“转正倒计时。我们悄悄为你收集了一些相遇，趁着正式封缄前，来给回忆添点色彩吧？”';
  const onboardingPrimaryLabel = isMemoirFinalized ? '翻开职场画卷' : '预览并定制画卷';
  const memoirCoverSubtitle = isMemoirFinalized
    ? '入职第 90 天 · 一路同行'
    : `入职第 ${onboardingDays} 天 · 画卷装帧中…`;
  const visibleFootprintRecords = MEMOIR_FOOTPRINT_RECORDS.filter((record) => !hiddenFootprintIds.includes(record.id));
  const visibleEmotionRecords = MEMOIR_EMOTION_RECORDS.filter(
    (record) => !hiddenEmotionIds.includes(record.id) && record.day <= Math.min(onboardingDays, 90),
  );
  const greetingCount = visibleFootprintRecords.filter((record) => record.type === 'greeting').length;
  const helpCount = visibleFootprintRecords.filter((record) => record.type === 'help').length;
  const diningCount = visibleFootprintRecords.filter((record) => record.type === 'dining').length;
  const mentorConnection = {
    id: 'mentor-lin',
    name: '林师姐',
    avatar: '师',
    meta: '设计交互中心',
    relation: '带教导师',
    note: '给过转正准备建议',
  };
  const deepConnectionItems = [
    mentorConnection,
    ...connectedPeers.map((peer) => ({
      id: `peer-${peer.id}`,
      name: peer.name,
      avatar: peer.avatarEmoji || peer.name.slice(-1),
      meta: peer.department,
      relation: '同期卡连接',
      note: `D${peer.connectedAtDay} 打过招呼${peer.traits.length > 0 ? ` · ${peer.traits.slice(0, 2).join('、')}` : ''}`,
    })),
  ];
  const emotionDistribution = (['充电中', '在路上', '有点累', '想躲一会儿', '不想说'] as const).map((label) => {
    const meta = EMOTION_LABEL_META[label];
    const count = visibleEmotionRecords.filter((record) => record.label === label).length;
    return {
      label,
      count,
      color: meta.color,
    };
  });
  const emotionTotal = Math.max(visibleEmotionRecords.length, 1);
  let emotionPieCursor = 0;
  const emotionPieGradient = emotionDistribution
    .filter((item) => item.count > 0)
    .map((item) => {
      const start = emotionPieCursor;
      const end = start + (item.count / emotionTotal) * 100;
      emotionPieCursor = end;
      return `${item.color} ${start}% ${end}%`;
    })
    .join(', ');
  const peerWallAvatarItems = deepConnectionItems.slice(0, 6);
  const selectedInterestTagItems = selectedInterestTags.map((label) => {
    const presetTag = INTEREST_TAGS.find((tag) => tag.label === label);
    return presetTag || { id: `custom-${label}`, label, emoji: '' };
  });
  const foldedInterestTagItems = INTEREST_TAGS.filter((tag) => tag.id !== 'other' && !selectedInterestTags.includes(tag.label));

  const handleNextOnboarding = () => {
    if (isMemoirFinalized) {
      handleStartMemoir();
      return;
    }
    setSubView('onboarding-2');
  };

  const handleStartMemoir = () => {
    setSubView('overview');
    toast('已打开你的 90 天时光画卷。');
  };

  const handleSkipOnboarding = () => {
    setSubView('overview');
    toast('已跳过引导。');
  };

  const handleExitToCard = () => {
    setSubView('settings-entry');
  };

  const handleOpenExportPreview = () => {
    if (!isMemoirFinalized) {
      toast('入职第 90 天后才能导出画卷长图。');
      return;
    }
    setShowExportPreview(true);
  };

  const handleDownloadExportImage = async () => {
    if (isExportingImage) return;

    setIsExportingImage(true);
    toast('📷 正在生成画卷长图…');

    try {
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      });

      const posterNode = exportPosterRef.current;
      if (!posterNode) {
        throw new Error('export poster missing');
      }

      const dataUrl = await exportMemoirScrollImage(posterNode);
      downloadDataUrl(dataUrl, `和拍-90天时光画卷-${new Date().toISOString().slice(0, 10)}.png`);
      toast('画卷长图已保存到本地。');
    } catch {
      toast('画卷长图生成失败，请稍后再试。');
    } finally {
      setIsExportingImage(false);
    }
  };

  const exportWishStyles: Record<string, { color: string; border: string }> = {
    'w-1': { color: '#FFF9E6', border: '#FFE9A3' },
    'w-2': { color: '#F2F9F3', border: '#C8EBC9' },
    'w-3': { color: '#F6F5FF', border: '#DDD9FF' },
  };
  const exportMoments = INITIAL_MOMENTS
    .filter((moment) => [2, 3, 5, 28, 42, 84].includes(moment.day))
    .map((moment) => ({
      day: moment.day,
      eventType: moment.eventType,
      location: moment.location,
      summary: moment.isRealConnection ? moment.realConnectionText : moment.anonymousText,
      note: moment.sealedNote,
      avatarEmoji: moment.avatarEmoji,
    }));
  const exportPosterProps = useMemo(
    () => ({
      coverUrl: MEMOIR_COVERS[activeCoverIdx],
      userName: '小张',
      department: '设计部',
      greetingCount,
      helpCount,
      diningCount,
      peerAvatars: peerWallAvatarItems.map((item) => ({
        id: item.id,
        avatar: item.avatar,
        name: item.name,
      })),
      departmentSegments: DEPARTMENT_SEGMENTS.map((segment) => ({
        label: segment.label,
        percent: segment.percent,
        color: segment.color,
        count: segment.count,
      })),
      emotionItems: emotionDistribution,
      emotionTotal,
      wishes: wishes.map((wish) => ({
        id: wish.id,
        text: wish.text,
        rotate: wish.rotate,
        color: exportWishStyles[wish.id]?.color ?? '#FCFBFA',
        border: exportWishStyles[wish.id]?.border ?? '#ECE6DB',
      })),
      moments: exportMoments,
      blessings: INITIAL_ME_BLESSINGS.slice(0, 3).map((item) => ({
        senderName: item.senderName,
        content: item.content,
        isAnonymous: item.isAnonymous,
      })),
      interestTags: selectedInterestTags.slice(0, 6),
    }),
    [
      activeCoverIdx,
      greetingCount,
      helpCount,
      diningCount,
      peerWallAvatarItems,
      emotionDistribution,
      emotionTotal,
      wishes,
      selectedInterestTags,
      exportMoments,
    ],
  );

  const handleChangeCover = () => {
    const nextIdx = (activeCoverIdx + 1) % MEMOIR_COVERS.length;
    setActiveCoverIdx(nextIdx);
    toast('🎨 封面图切换成功！');
  };

  const handleDeleteMemoir = () => {
    toast('🗑️ 时光合影已安全隐藏。你可以在接下来的入职天数中重新生成。');
    setSubView('settings-entry');
  };

  const toggleDeleteCard = (cardId: string) => {
    if (deletedCards.includes(cardId)) {
      setDeletedCards(prev => prev.filter(id => id !== cardId));
      toast('♻️ 原卡片信息已恢复。');
    } else {
      setDeletedCards(prev => [...prev, cardId]);
      toast('✂️ 该卡片模块已从本次时光总览中收起。');
    }
  };

  const toggleFootprintRecord = (recordId: string) => {
    setHiddenFootprintIds((prev) => (
      prev.includes(recordId)
        ? prev.filter((id) => id !== recordId)
        : [...prev, recordId]
    ));
  };

  const toggleEmotionRecord = (recordId: string) => {
    setHiddenEmotionIds((prev) => (
      prev.includes(recordId)
        ? prev.filter((id) => id !== recordId)
        : [...prev, recordId]
    ));
  };

  const handleToggleAlumniVolunteer = (nextValue: boolean) => {
    setIsAlumniVolunteer(nextValue);
    toast(nextValue
      ? '已开启。谢谢你愿意搭把手。'
      : '已关闭老带新志愿者。');
  };

  const toggleInterestTag = (label: string) => {
    const nextTags = selectedInterestTags.includes(label)
      ? selectedInterestTags.filter((item) => item !== label)
      : [...selectedInterestTags, label];
    onUpdateInterestTags(nextTags);
  };

  const addCustomInterestTag = () => {
    const nextTag = customInterestInput.trim().replace(/\s+/g, ' ').slice(0, 12);
    if (!nextTag || nextTag === '其他' || selectedInterestTags.includes(nextTag)) return;
    onUpdateInterestTags([...selectedInterestTags, nextTag]);
    setCustomInterestInput('');
    setIsCustomInterestOpen(false);
    setIsInterestLibraryOpen(false);
  };
  const sheetPortalTarget = typeof document !== 'undefined'
    ? document.getElementById('hepai-h5-app-shell')
    : null;

  return (
    <div ref={memoirContainerRef} className="w-full text-left font-sans select-none" id="memoir-module-container">
      {isMemoirFinalized && typeof document !== 'undefined' && createPortal(
        <div
          aria-hidden
          style={{ position: 'fixed', left: -10000, top: 0, pointerEvents: 'none' }}
        >
          <MemoirScrollExportPoster
            ref={exportPosterRef}
            {...exportPosterProps}
          />
        </div>,
        document.body,
      )}
      <AnimatePresence mode="wait">
        
        {/* ================= 1. 【设置页·合影入口卡 (Memoir_EntryCard)】 ================= */}
        {subView === 'settings-entry' && (
          <motion.div
            key="memoir-entry-card-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Main entry card */}
            <div 
              onClick={() => {
                if (onboardingDays >= 83) {
                  setSubView('onboarding-1');
                } else {
                  toast(`🔒 您的入职时光还未生成哦，目前是第 ${onboardingDays} 天。请将后台调至 D83+ 提前预览！`);
                }
              }}
              className={`rounded-[24px] border p-4.5 relative overflow-hidden transition-all duration-300 active:scale-[0.99] cursor-pointer ${
                onboardingDays >= 83 
                  ? 'bg-[#FCFAF7] border-[#ECE6D9] hover:bg-white shadow-xs' 
                  : 'bg-[#F9FAFB] border-stone-200/50 opacity-95'
              }`}
              id="memoir-entry-card"
            >
              {/* Warm ambient sunset decoration glow */}
              <div className="absolute top-[-10px] right-[-10px] w-24 h-24 bg-gradient-to-br from-amber-200/45 to-indigo-200/35 rounded-full blur-xl pointer-events-none" />
              
              {/* Row 1: Left Key Identity (with dynamic book/lock state) and Right progress */}
              <div className="flex items-start justify-between gap-3 relative z-10">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
                    onboardingDays >= 83 
                      ? 'bg-amber-50/90 border-[#F5EEDB] text-amber-700' 
                      : 'bg-stone-50 border-stone-200/60 text-stone-300 opacity-70'
                  }`}>
                    {onboardingDays >= 83 ? (
                      <HepaiIcon name="memoir-scroll" className="text-[18px]" toneClassName="text-amber-700" />
                    ) : (
                      <Lock className="w-4.5 h-4.5 stroke-[2.2px]" />
                    )}
                  </div>
                  
                  <div className="min-w-0 pt-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-[13px] font-black tracking-tight text-[#1B1C1C] whitespace-nowrap">
                        90天时光画卷
                      </h4>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${
                        onboardingDays >= 83 
                          ? 'bg-amber-50 text-amber-700 border-[#F5EEDB]' 
                          : 'bg-stone-100/90 text-stone-500 border-stone-200/50'
                      }`}>
                        {onboardingDays >= 83 ? '待开启' : '未生成'}
                      </span>
                    </div>
                    <p className="mt-2 text-[12px] font-bold leading-relaxed text-[#787586]">
                      {onboardingDays >= 83
                        ? '属于你前三个月的点滴回忆，已经准备好了！'
                        : '和·拍正在记录你日常的点点滴滴。'}
                    </p>
                  </div>
                </div>

                {onboardingDays >= 83 && (
                  <span className="mt-1 text-[10px] text-amber-700 font-extrabold bg-amber-50 pointer-events-none py-1 px-3 rounded-full border border-amber-100/80 hover:bg-amber-100/40 transition-all shrink-0">
                    点击开启
                  </span>
                )}
              </div>

              {onboardingDays < 83 && (
                <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] font-medium relative z-10 pl-11.5">
                  <span className="flex items-center gap-1.5 text-stone-400">
                    <HepaiIcon name="peer-circle" className="text-[14px]" toneClassName="text-stone-400" />
                    本届同期 42 位伙伴静候
                  </span>
                  <span className="text-[#5640DA] font-extrabold">入职 83 天后开启</span>
                </div>
              )}
            </div>

            <div className="bg-white rounded-[24px] border border-stone-100 p-4.5 space-y-3 shadow-xs" id="interest-tag-settings">
              <div className="flex items-center justify-between gap-3 border-b border-stone-50 pb-2.5">
                <div>
                  <span className="text-xs font-black text-[#1B1C1C] block">
                    兴趣标签
                  </span>
                  <span className="mt-1 block text-[10.5px] font-semibold text-stone-400">
                    {selectedInterestTags.length > 0 ? `已选 ${selectedInterestTags.length} 个` : '还没有选择'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsInterestLibraryOpen((prev) => !prev)}
                    className="rounded-full border border-[#E7E2FF] bg-[#FBF9F8] px-3 py-1.5 text-[10.5px] font-black text-[#5640DA] transition hover:bg-[#E4DFFF] active:scale-[0.98]"
                  >
                    {isInterestLibraryOpen ? '收起' : '展开更多'}
                  </button>
                  {selectedInterestTags.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateInterestTags([])}
                      className="rounded-full border border-[#E7E2FF] bg-white px-3 py-1.5 text-[10.5px] font-black text-[#5640DA] transition hover:bg-[#F8F6FF] active:scale-[0.98]"
                    >
                      清空
                    </button>
                  )}
                </div>
              </div>

              {selectedInterestTagItems.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selectedInterestTagItems.map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleInterestTag(tag.label)}
                      className="flex min-h-10 items-center justify-center gap-1.5 rounded-[14px] border border-[#5640DA] bg-[#5640DA] px-2.5 py-2 text-[11px] font-extrabold text-white shadow-[0_8px_16px_rgba(86,64,218,0.14)] transition-all active:scale-[0.98]"
                    >
                      {tag.emoji && <span>{tag.emoji}</span>}
                      <span className="truncate">{tag.label}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-[16px] border border-dashed border-[#E7E2FF] bg-[#FAFAFD] px-4 py-3 text-[11px] font-bold text-stone-400">
                  还没有兴趣标签，展开后可以选几个。
                </div>
              )}

              {isInterestLibraryOpen && (
                <div className="space-y-2 border-t border-stone-50 pt-3">
                  <div className="text-[10.5px] font-black text-stone-400">
                    可添加标签
                  </div>
                  {foldedInterestTagItems.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {foldedInterestTagItems.map((tag) => (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleInterestTag(tag.label)}
                          className="flex min-h-10 items-center justify-center gap-1.5 rounded-[14px] border border-[#ECEAF4] bg-[#FAFAFD] px-2.5 py-2 text-[11px] font-extrabold text-[#1B1C1C] transition-all hover:border-[#DCD7FF] hover:bg-[#F8F6FF] active:scale-[0.98]"
                        >
                          <span>{tag.emoji}</span>
                          <span className="truncate">{tag.label}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setIsCustomInterestOpen(true)}
                        className="flex min-h-10 items-center justify-center gap-1.5 rounded-[14px] border border-[#ECEAF4] bg-[#FAFAFD] px-2.5 py-2 text-[11px] font-extrabold text-[#1B1C1C] transition-all hover:border-[#DCD7FF] hover:bg-[#F8F6FF] active:scale-[0.98]"
                      >
                        <span>＋</span>
                        <span className="truncate">其他</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-[16px] bg-[#FAFAFD] px-4 py-3 text-[11px] font-bold text-stone-400">
                      已经把标签库都选上了。
                    </div>
                  )}

                  {isCustomInterestOpen && (
                    <div className="grid grid-cols-[1fr_auto] gap-2 rounded-[16px] border border-[#E7E2FF] bg-[#FAFAFD] p-2">
                      <input
                        value={customInterestInput}
                        onChange={(event) => setCustomInterestInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') addCustomInterestTag();
                        }}
                        maxLength={12}
                        placeholder="写一个你的兴趣"
                        className="min-w-0 rounded-[13px] border border-[#ECEAF4] bg-white px-3 py-2 text-[11px] font-bold text-[#1B1C1C] outline-none placeholder:text-stone-300 focus:border-[#5640DA]"
                      />
                      <button
                        type="button"
                        onClick={addCustomInterestTag}
                        className="rounded-[13px] bg-[#5640DA] px-3 py-2 text-[11px] font-black text-white transition hover:brightness-105 active:scale-[0.98]"
                      >
                        添加
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Privacy preferences blocks as required by entry card specification */}
            <div className="bg-white rounded-[24px] border border-stone-100 p-4.5 space-y-4 shadow-xs" id="memoir-privacy-settings">
              <span className="text-xs font-black text-[#1B1C1C] block border-b border-stone-50 pb-2.5">
                社交隐私设置
              </span>

              {/* Privacy Item 1 */}
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[12.5px] font-extrabold text-stone-850 block">
                    只显示大部门，不显示小组
                  </span>
                  <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                    保护个人隐私，避免被精准定位
                  </span>
                </div>
                <ToggleSwitch
                  id="switch-anonymize-department"
                  checked={isDepartmentScopeLimited}
                  onChange={onToggleDepartmentScope}
                  ariaLabel="只显示大部门，不显示小组"
                />
              </div>

              {/* Privacy Item 2 */}
              <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-stone-50">
                <div className="space-y-1">
                  <span className="text-[12.5px] font-extrabold text-stone-850 block">
                    仅限同期同事可见
                  </span>
                  <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                    {isMemoirPeerOnly ? '时光画卷只给同一批入职的伙伴查看' : '可见范围已放宽，可由你继续调整'}
                  </span>
                </div>
                <ToggleSwitch
                  id="switch-memoir-peer-only"
                  checked={isMemoirPeerOnly}
                  onChange={onToggleMemoirPeerOnly}
                  ariaLabel="仅限同期同事可见"
                />
              </div>
            </div>

            <div className="bg-white rounded-[24px] border border-stone-100 p-4.5 space-y-4 shadow-xs" id="push-care-settings">
              <span className="text-xs font-black text-[#1B1C1C] block border-b border-stone-50 pb-2.5">
                每日推片与关怀设置
              </span>

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[12.5px] font-extrabold text-stone-850 block">
                    每日一卡接收频率
                  </span>
                  <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                    按你舒服的节奏收到推荐
                  </span>
                </div>
                <label className="relative shrink-0">
                  <select
                    value={cardFrequency}
                    onChange={(event) => {
                      const nextValue = event.target.value as typeof cardFrequency;
                      onUpdateCardFrequency(nextValue);
                    }}
                    className="h-9 appearance-none rounded-[14px] border border-[#E7E2FF] bg-white py-0 px-3.5 text-[11px] font-black text-[#5640DA] shadow-[0_6px_14px_rgba(86,64,218,0.06)] outline-none transition hover:bg-[#FBF9F8] focus:border-[#C4B5FD] focus:ring-2 focus:ring-[#C4B5FD]/40"
                  >
                    <option value="daily">每日一卡</option>
                    <option value="twice-weekly">每周2次</option>
                    <option value="pause-7-days">暂停7天</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-stone-50">
                <div className="space-y-1">
                  <span className="text-[12.5px] font-extrabold text-stone-850 block">
                    关闭情绪轻签入口
                  </span>
                  <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                    关闭后首页将不再显示情绪打卡
                  </span>
                </div>
                <ToggleSwitch
                  id="switch-hide-emotion-entry"
                  checked={isEmotionEntryHidden}
                  onChange={onToggleEmotionEntryHidden}
                  ariaLabel="关闭情绪轻签入口"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-stone-50">
                <div className="space-y-1">
                  <span className="text-[12.5px] font-extrabold text-stone-850 block">
                    关闭风险信号关怀
                  </span>
                  <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                    谢绝来自系统的隐藏关照推送
                  </span>
                </div>
                <ToggleSwitch
                  id="switch-close-care-signal"
                  checked={isCareSignalClosed}
                  onChange={onToggleCareSignalClosed}
                  ariaLabel="关闭风险信号关怀"
                />
              </div>
            </div>

            <div className="bg-white rounded-[24px] border border-stone-100 p-4.5 space-y-4 shadow-xs" id="data-privacy-settings">
              <span className="text-xs font-black text-[#1B1C1C] block border-b border-stone-50 pb-2.5">
                数据与隐私
              </span>

              <button
                type="button"
                onClick={onExportMyData}
                className="w-full flex items-center justify-between gap-4 text-left transition active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FBF9F8] text-[#5640DA] border border-[#E7E2FF]">
                    <FileDown className="h-4.5 w-4.5" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <span className="text-[12.5px] font-extrabold text-stone-850 block">
                      导出我的全部数据
                    </span>
                    <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                      查看自己留下的互动记录
                    </span>
                  </div>
                </div>
                <HepaiIcon name="enter" className="text-[16px]" toneClassName="text-stone-300" />
              </button>

              <button
                type="button"
                onClick={() => setIsPrivacyNoteOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-4 pt-3.5 border-t border-stone-50 text-left transition active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <HepaiIcon name="verified" className="text-[18px]" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <span className="text-[12.5px] font-extrabold text-stone-850 block">
                      隐私承诺与说明
                    </span>
                    <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                      说明和·拍如何保护你的信息
                    </span>
                  </div>
                </div>
                <HepaiIcon name="enter" className="text-[16px]" toneClassName="text-stone-300" />
              </button>

              {isPrivacyNoteOpen && (
                <div className="rounded-[18px] border border-emerald-100 bg-emerald-50/40 px-4 py-3 text-[11px] font-semibold leading-relaxed text-emerald-900">
                  和·拍只呈现你主动留下的互动记录。情绪轻签只给你自己看；拼桌和打招呼不读取聊天内容；后台只看群体趋势，不展示具体个人。
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const confirmed = window.confirm('确定注销和·拍账号吗？注销后，你在和·拍里的记录将不再保留。');
                  if (confirmed) onDeleteAccount();
                }}
                className="w-full flex items-center justify-between gap-4 pt-3.5 border-t border-stone-50 text-left transition active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500 border border-rose-100">
                    <LogOut className="h-4.5 w-4.5" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <span className="text-[12.5px] font-extrabold text-rose-500 block">
                      注销和·拍账号
                    </span>
                    <span className="text-[10.5px] text-stone-400 block leading-relaxed font-semibold">
                      注销前会再次向你确认
                    </span>
                  </div>
                </div>
                <HepaiIcon name="enter" className="text-[16px]" toneClassName="text-stone-300" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ================= 2. 【首次进入引导页 (Memoir_Onboarding)】 ================= */}
        {subView === 'onboarding-1' && (
          <motion.div
            key="memoir-onboarding-1"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="bg-white rounded-[28px] border border-white/70 p-6 flex flex-col justify-between min-h-[360px] relative shadow-[0_18px_48px_rgba(15,23,42,0.08)] overflow-hidden"
            id="memoir-onboarding-screen-1"
          >
            {/* Decors */}
            <div className="absolute top-[-30px] left-[-30px] w-36 h-36 bg-[#E4DFFF]/55 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-[-35px] right-[-35px] w-40 h-40 bg-[#FAF5FF]/60 rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-4 pt-4 relative z-10 text-center">
              <BrandLogo className="mx-auto mb-2 h-16 w-16 rounded-[20px] shadow-[0_12px_26px_rgba(86,64,218,0.18)]" />
              <h2 className="text-[15.5px] font-black tracking-tight text-[#1B1C1C]">
                {onboardingIntroTitle}
              </h2>
              <p className="text-[13px] text-[#474555] leading-relaxed font-semibold px-2">
                {onboardingIntroCopy}
              </p>
            </div>

            <div className="space-y-3 pt-6 relative z-10">
              <button
                type="button"
                onClick={handleNextOnboarding}
                className="w-full py-3.5 bg-[#5640DA] font-black text-white rounded-xl text-xs active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-[0_10px_24px_rgba(86,64,218,0.22)] hover:brightness-105 cursor-pointer"
                id="btn-memoir-onboarding-reveal"
              >
                <span>{onboardingPrimaryLabel}</span>
              </button>
              
              <button
                type="button"
                onClick={handleSkipOnboarding}
                className="w-full py-2.5 bg-stone-50 hover:bg-stone-100 border border-stone-150 text-stone-500 font-bold rounded-xl text-xs active:scale-98 transition-all cursor-pointer"
              >
                跳过
              </button>
            </div>
          </motion.div>
        )}

        {subView === 'onboarding-2' && (
          <motion.div
            key="memoir-onboarding-2"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="bg-white rounded-[28px] border border-white/70 p-6 flex flex-col justify-between min-h-[360px] relative shadow-[0_18px_48px_rgba(15,23,42,0.08)] overflow-hidden"
            id="memoir-onboarding-screen-2"
          >
            {/* Decors */}
            <div className="absolute top-[-30px] right-[-30px] w-36 h-36 bg-[#E4DFFF]/50 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-[-35px] left-[-35px] w-40 h-40 bg-[#F1F3FB] rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-4 pt-4 relative z-10 text-center">
              <BrandLogo className="mx-auto mb-2 h-16 w-16 rounded-[20px] shadow-[0_12px_26px_rgba(86,64,218,0.18)]" />
              <h2 className="text-[15.5px] font-black tracking-tight text-[#1B1C1C]">
                你的空间，由你定义
              </h2>
              <p className="text-[13px] text-[#474555] leading-relaxed font-semibold px-2">
                “你可以隐藏不想留的、给回忆写两句话、换个封面。”
              </p>
              <p className="text-[12.5px] text-[#5640DA] font-extrabold leading-normal">
                这是只属于你的一页。
              </p>
            </div>

            <div className="space-y-3 pt-6 relative z-10">
              <button
                type="button"
                onClick={handleStartMemoir}
                className="w-full py-3.5 bg-[#5640DA] font-black text-white rounded-xl text-xs active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-[0_10px_24px_rgba(86,64,218,0.22)] hover:brightness-105 cursor-pointer"
                id="btn-memoir-onboarding-start"
              >
                <span>现在开始</span>
              </button>
              
              <div className="flex justify-between items-center px-1">
                <button
                  type="button"
                  onClick={() => setSubView('onboarding-1')}
                  className="text-[11px] text-stone-400 font-bold hover:text-[#5640DA] cursor-pointer"
                >
                  返回上一步
                </button>
                <button
                  type="button"
                  onClick={handleSkipOnboarding}
                  className="text-[11px] text-stone-400 font-bold hover:text-[#5640DA] cursor-pointer"
                  id="btn-memoir-onboarding-skip"
                >
                  跳过
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================= 3. 【合影总览页 (Memoir_Overview)】 ================= */}
        {subView === 'overview' && (
          <motion.div
            key="memoir-overview-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-4 flex flex-col font-sans text-stone-800"
            id="memoir-overview-screen"
          >
            {/* Top Navigation Row */}
            <div className="flex items-center bg-white px-3.5 py-2.5 rounded-2xl border border-stone-100 shadow-xxs">
              <button 
                type="button"
                onClick={handleExitToCard}
                className="text-xs font-black text-stone-500 hover:text-stone-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <HepaiIcon
                  name="back"
                  className="text-[1em] leading-none"
                  toneClassName="text-stone-500"
                  style={{ fontVariationSettings: "'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 20" }}
                />
                返回
              </button>
            </div>

            {/* 1. TOP HEADER COVER CARD */}
            <div className="bg-white rounded-[26px] border border-stone-100 shadow-xs overflow-hidden relative">
              {/* Cover picture display */}
              <div className="h-28 w-full relative">
                <img 
                  src={MEMOIR_COVERS[activeCoverIdx]} 
                  alt="Memoir Cover" 
                  className="w-full h-full object-cover select-none transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                
                {/* Cover Text Info overlay */}
                <div className="absolute bottom-2.5 left-4 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-stone-100 border border-white/30 flex items-center justify-center text-sm font-bold shadow-xs">
                    👨‍💻
                  </div>
                  <div className="text-left">
                    <h3 className="text-[13px] font-black text-white leading-tight">
                      小张 设计部
                    </h3>
                    <p className="text-[10px] text-white/80 mt-0.5 font-bold">
                      {memoirCoverSubtitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. NAVIGATION AREA: BENTO BOX GRID 2x3 OR DESKTOP ASYMMETRICAL CELLS */}
            <div className="grid grid-cols-2 gap-3" id="memoir-bento-grid">
              
              {/* Cell 1: 同期墙 */}
              {!deletedCards.includes('c-peer') && (
                <div
                  onClick={() => setSubView('peer-wall')}
                  className="bg-[#FBF9F8] hover:bg-white border border-[#DDD9FF] hover:border-[#C9C2FF] rounded-[24px] p-3.5 flex flex-col justify-between text-left relative min-h-[140px] group cursor-pointer transition-all shadow-xxs active:scale-[0.99]"
                >
                  <button 
                    type="button" 
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleDeleteCard('c-peer');
                    }}
                    className="absolute top-2.5 right-2 text-stone-401 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-[#5640DA]">
                      <HepaiIcon name="peer-circle" className="text-[14px]" />
                      <span>并肩走来的同期</span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-bold leading-tight">
                      实名连接与浅层交集
                    </p>
                  </div>
                  
                  {/* Avatars pool visualization */}
                  <div className="my-2.5 flex items-center justify-start -space-x-2 overflow-hidden py-1">
                    {peerWallAvatarItems.map((item) => (
                      <div 
                        key={item.id}
                        className="w-7 h-7 rounded-full bg-white border-2 border-[#DDD9FF] flex items-center justify-center text-[10px] font-black text-[#4F46E5] shadow-xs select-none"
                      >
                        {item.avatar}
                      </div>
                    ))}
                  </div>

                  <span className="text-[10.5px] text-[#5640DA] font-extrabold block">
                    42位同期新人
                  </span>
                </div>
              )}

              {/* Cell 2: 你的足迹 */}
              {!deletedCards.includes('c-footprint') && (
                <div
                  onClick={() => setActiveSheet('footprint')}
                  className="bg-[#FAFDF8] hover:bg-white border border-[#D5ECC8] hover:border-[#BFE3AD] rounded-[24px] p-3.5 flex flex-col justify-between text-left relative min-h-[140px] group cursor-pointer transition-all shadow-xxs active:scale-[0.99]"
                >
                  <button 
                    type="button" 
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleDeleteCard('c-footprint');
                    }}
                    className="absolute top-2.5 right-2 text-stone-401 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-[#006C4C]">
                      <HepaiIcon name="footprint" className="text-[14px]" />
                      <span>你的足迹</span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-bold leading-tight">
                      你做过的事
                    </p>
                  </div>

                  {/* Quantitative mini tracker list */}
                  <div className="space-y-1 my-2 text-[#1B1C1C]">
                    <div className="text-[10.5px] font-bold flex items-center justify-between">
                      <span>打个招呼</span>
                      <span className="font-mono text-xs font-black">{greetingCount} 次</span>
                    </div>
                    <div className="text-[10.5px] font-bold flex items-center justify-between">
                      <span>求助和答</span>
                      <span className="font-mono text-xs font-black">{helpCount} 次</span>
                    </div>
                    <div className="text-[10.5px] font-bold flex items-center justify-between">
                      <span>午餐拼桌</span>
                      <span className="font-mono text-xs font-black">{diningCount} 回</span>
                    </div>
                  </div>

                  <span className="text-[10.5px] text-[#006C4C] font-extrabold block">
                    温情悄悄记录
                  </span>
                </div>
              )}

              {/* Cell 3: 部门覆盖图 */}
              {!deletedCards.includes('c-dept') && (
                <div className="bg-[#FCFAF2] border border-[#EBE3C8] rounded-[24px] p-3.5 flex flex-col justify-between text-left relative min-h-[140px] group">
                  <button 
                    type="button" 
                    onClick={() => toggleDeleteCard('c-dept')}
                    className="absolute top-2.5 right-2 text-stone-401 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-700">
                      <HepaiIcon name="department-hub" className="text-[14px]" toneClassName="text-amber-700" />
                      <span>部门覆盖图</span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-bold leading-tight">
                      相遇伙伴的大中心
                    </p>
                  </div>

                  {/* Tiny simulated colorful ratio bar */}
                  <div className="my-2.5 space-y-1">
                    <div className="relative w-full h-1.5 bg-stone-200 rounded-full flex">
                      {DEPARTMENT_SEGMENTS.map((segment) => (
                        <button
                          key={segment.id}
                          type="button"
                          onMouseEnter={() => setActiveDeptTooltip(segment.id)}
                          onMouseLeave={() => setActiveDeptTooltip(null)}
                          onFocus={() => setActiveDeptTooltip(segment.id)}
                          onBlur={() => setActiveDeptTooltip(null)}
                          onPointerDown={() => setActiveDeptTooltip(segment.id)}
                          onPointerUp={() => setActiveDeptTooltip(null)}
                          onClick={() => {
                            setActiveDeptTooltip(segment.id);
                            window.setTimeout(() => {
                              setActiveDeptTooltip((current) => (current === segment.id ? null : current));
                            }, 1200);
                          }}
                          className="relative h-full first:rounded-l-full last:rounded-r-full transition-[filter] hover:brightness-95 focus:outline-none"
                          style={{ width: `${segment.percent}%`, backgroundColor: segment.color }}
                          aria-label={`${segment.label} · ${segment.count} 人`}
                        >
                          {activeDeptTooltip === segment.id && (
                            <span className="pointer-events-none absolute left-1/2 bottom-3 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-2 py-1 text-[9px] font-bold text-white shadow-sm">
                              {segment.label} · {segment.count} 人
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-[9px] text-[#1B1C1C]/80 font-bold mt-1.5">
                      <span>运营40%</span>
                      <span>技术30%</span>
                    </div>
                  </div>

                  <span className="text-[10.5px] text-amber-700 font-extrabold block">
                    连接 6 个中心
                  </span>
                </div>
              )}

              {/* Cell 4: 情绪曲线 */}
              {!deletedCards.includes('c-[#FFF9FE]') && (
                <div
                  onClick={() => setActiveSheet('emotion')}
                  className="bg-[#FCFAF9] hover:bg-white border border-[#ECDAD5] hover:border-[#E8C8BF] rounded-[24px] p-3.5 flex flex-col justify-between text-left relative min-h-[140px] group cursor-pointer transition-all shadow-xxs active:scale-[0.99]"
                >
                  <button 
                    type="button" 
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleDeleteCard('c-[#FFF9FE]');
                    }}
                    className="absolute top-2.5 right-2 text-stone-401 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-rose-600">
                      <HepaiIcon name="mood-chart" className="text-[14px]" toneClassName="text-rose-600" />
                      <span>情绪曲线</span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-bold leading-tight">
                      90 天工作日轻签汇总
                    </p>
                  </div>

                  <div className="my-2 flex items-center gap-3 select-none">
                    <div
                      className="h-11 w-11 shrink-0 rounded-full border border-white shadow-xxs"
                      style={{ background: `conic-gradient(${emotionPieGradient || '#E8E6EF 0% 100%'})` }}
                    />
                    <div className="grid flex-1 grid-cols-2 gap-x-2 gap-y-1">
                      {emotionDistribution.filter((item) => item.count > 0).slice(0, 4).map((item) => (
                        <span key={item.label} className="flex items-center gap-1 text-[8.5px] font-bold text-stone-400">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="text-[10.5px] text-rose-600 font-extrabold block">
                    90 天心情占比
                  </span>
                </div>
              )}

              {/* Cell 5: 同期对你说 */}
              {!deletedCards.includes('c-wishes') && (
                <div 
                  onClick={() => setSubView('blessings-wall')}
                  className={`col-span-2 bg-[#FCFBFA] hover:bg-white border border-[#ECE0CC] hover:border-amber-300 rounded-[24px] p-4 flex flex-col gap-2 text-left relative group cursor-pointer transition-all shadow-xxs active:scale-[0.99] ${
                    onboardingDays >= 90 ? 'min-h-[160px]' : ''
                  }`}
                >
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDeleteCard('c-wishes');
                    }}
                    className="absolute top-2.5 right-2 text-stone-401 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity p-1 cursor-pointer z-10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1 border-b border-stone-100 pb-2">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[#B45309]">
                      <HepaiIcon name="blessing-wall" className="text-[14px]" toneClassName="text-[#B45309]" />
                      <span>同期对你说</span>
                    </div>
                    <p className="text-[10px] text-amber-700 font-black leading-tight">
                      <span>
                        {onboardingDays >= 90
                          ? '那些被封好的话，今天可以看了。'
                          : '已有 3 位同期给你留了言，将在第 90 天解锁。'}
                      </span>
                    </p>
                  </div>

                  {onboardingDays >= 90 && (
                    <div className="grid grid-cols-3 gap-2 select-none pointer-events-none">
                      {wishes.map((w) => (
                        <div
                          key={w.id}
                          style={{ transform: `rotate(${w.rotate}deg)` }}
                          className={`${w.color} relative overflow-hidden p-2.5 rounded-xl border flex items-center justify-center text-center shadow-xxs transition-transform duration-300`}
                        >
                          <p className="text-[9.5px] text-[#1B1C1C]/90 font-bold leading-normal">
                            {w.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <span className="text-[10.5px] text-[#B45309] font-black block">
                    点击查看祝福墙
                  </span>
                </div>
              )}

              {/* Cell 6: 关键时刻手账 */}
              {!deletedCards.includes('c-scrapbook') && (
                <div 
                  onClick={() => setSubView('moments-timeline')}
                  className="col-span-2 bg-[#FCFBFA] hover:bg-white border border-[#DDDDF2] hover:border-purple-300 rounded-[24px] p-4 flex flex-col justify-between text-left relative min-h-[160px] group cursor-pointer transition-all shadow-xxs active:scale-[0.99]"
                >
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDeleteCard('c-scrapbook');
                    }}
                    className="absolute top-2.5 right-2 text-stone-410 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity p-1 cursor-pointer z-10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1 border-b border-stone-100 pb-2">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[#5C52A3]">
                      <HepaiIcon name="moments-book" className="text-[14px]" />
                      <span>关键时刻手账</span>
                    </div>
                    <p className="text-[10px] text-[#5640DA] font-black leading-tight">
                      <span>
                        {isMemoirFinalized
                          ? '翻阅你的 90 天专属手账'
                          : '已为你记录 7 个职场关键节点'}
                      </span>
                    </p>
                  </div>

                  {/* List of 2 main memorable points */}
                  <div className="space-y-2.5 my-3 pointer-events-none">
                    <div className="flex items-start gap-2.5 text-xs text-[#1B1C1C] font-bold">
                      <div className="bg-[#FAF5FF] border border-[#DDD9FF] px-2 py-0.5 rounded text-[10px] text-[#5640DA] font-mono shrink-0">
                        D4 拼
                      </div>
                      <div className="space-y-0.5">
                        <span className="block leading-snug font-extrabold text-[11.5px]">3号餐厅「生煎房」拼桌记</span>
                        <span className="text-[10px] text-stone-400 font-medium block">拿着餐补券的第一次窘迫畅聊，悄悄相遇</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 text-xs text-[#1B1C1C] font-bold">
                      <div className="bg-[#FAFDF8] border border-[#D5ECC8] px-2 py-0.5 rounded text-[10px] text-[#006C4C] font-mono shrink-0">
                        D15 战
                      </div>
                      <div className="space-y-0.5">
                        <span className="block leading-snug font-extrabold text-[11.5px]">深夜十分的系统协同联调</span>
                        <span className="text-[10px] text-stone-400 font-medium block">带教林师傅递来的暖意和陪伴</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[10.5px] text-[#5C52A3] font-black block">
                    点击查看完整时间轴
                  </span>
                </div>
              )}

            </div>

            {!isMemoirFinalized && (
              <p className="px-1 text-center text-[10px] font-semibold leading-relaxed text-stone-400/70">
                数据持续记录至第 90 天定档
              </p>
            )}

            {/* Recycled recovery drawer if items have been cropped */}
            {deletedCards.length > 0 && (
              <div className="bg-stone-100/60 rounded-[20px] p-3 text-left space-y-2 border border-dashed border-stone-200">
                <span className="text-[9.5px] font-black text-[#787586] uppercase tracking-wider block">
                  🎨 已收起的画卷小样 ({deletedCards.length} 个) — 点击一键缝补复原：
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {deletedCards.map(id => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleDeleteCard(id)}
                      className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-[10px] font-bold rounded-lg border border-stone-200 text-stone-600 flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <span>♻️ 缝补复原: {
                        id === 'c-peer' ? '同期关系' : 
                        id === 'c-footprint' ? '你的足迹' : 
                        id === 'c-dept' ? '部门覆盖' : 
                        id === 'c-[#FFF9FE]' ? '情绪曲线' : 
                        id === 'c-wishes' ? '祝福留言' : '关键手账'
                      }</span>
                      <span className="text-emerald-600 font-black">+</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. 【BOTTOM ACTION BAR】: Three lowkey/secondary action buttons */}
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={handleChangeCover}
                className="flex-1 py-2 px-1 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-500 font-black text-[11px] rounded-xl text-center cursor-pointer transition-all shrink-0 flex items-center justify-center gap-1 active:scale-97"
              >
                <Image className="w-3.5 h-3.5" />
                <span>换封面</span>
              </button>

              <button
                type="button"
                onClick={handleOpenExportPreview}
                disabled={!isMemoirFinalized}
                className={`flex-2 py-2 px-2 font-black text-[11px] rounded-xl text-center transition-all flex items-center justify-center gap-1.5 shadow-xs active:scale-97 ${
                  !isMemoirFinalized
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-[#5640DA] hover:brightness-105 text-white cursor-pointer'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出为图片</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteMemoir}
                className="flex-1 py-2 px-1 bg-stone-50 hover:bg-red-50 hover:text-red-600 border border-stone-200 text-stone-400 font-black text-[11px] rounded-xl text-center cursor-pointer transition-all shrink-0 flex items-center justify-center gap-1 active:scale-97"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>删除合影</span>
              </button>
            </div>
          </motion.div>
        )}

        {subView === 'peer-wall' && (
          <motion.div
            key="memoir-peer-wall-view"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="font-sans space-y-4"
            id="memoir-peer-wall-screen"
          >
            <div className="border-b border-stone-200/80 pb-4">
              <button
                type="button"
                onClick={() => setSubView('overview')}
                className="inline-flex items-center gap-2 rounded-[18px] border border-stone-100 bg-white px-4 py-2.5 text-[12px] font-black text-[#474555] shadow-xxs transition hover:bg-stone-50 active:scale-[0.98]"
              >
                <HepaiIcon
                  name="back"
                  className="text-[1em] leading-none"
                  toneClassName="text-[#474555]"
                  style={{ fontVariationSettings: "'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 20" }}
                />
                <span>返回时光总览</span>
              </button>
            </div>

            <div className="rounded-[24px] border border-[#DDD9FF] bg-[#FBF9F8] p-4 text-left shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[15px] font-black text-[#1B1C1C]">同期关系</h3>
                  <p className="mt-1 text-[11px] font-semibold leading-relaxed text-[#787586]">
                    实名连接才显示名字，匿名相遇仍然匿名。
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black text-[#5640DA] shadow-xxs">
                  42 位同期
                </span>
              </div>
            </div>

            <section className="space-y-2 rounded-[24px] border border-emerald-100 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[12px] font-black text-[#006C4C]">深度连接区</h4>
                  <p className="mt-1 text-[10px] font-bold text-stone-400">带教关系，以及你在每日一卡里主动打过招呼的人。</p>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-stone-400">实名展示</span>
              </div>
              {deepConnectionItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-[18px] border border-stone-100 bg-[#FAFAFD] px-3 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF3FF] text-[13px] font-black text-[#4F46E5]">
                    {item.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] font-black text-[#1B1C1C]">{item.name}</span>
                      <span className="rounded-full border border-[#D7F6E6] bg-[#F0FFF7] px-1.5 py-0.5 text-[9px] font-black text-[#006C4C]">
                        {item.relation}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-bold text-stone-400">{item.meta} · {item.note}</div>
                  </div>
                </div>
              ))}
            </section>

            <section className="space-y-2 rounded-[24px] border border-stone-100 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h4 className="text-[12px] font-black text-[#787586]">浅层交集区</h4>
                <span className="text-[10px] font-bold text-stone-400">匿名展示</span>
              </div>
              {[
                ['一位同期', '同样喜欢靠咖啡续命', 'D12 打过招呼'],
                ['一位同期', '都选了硬核桌游咖', 'D36 有过浅层交集'],
                ['一位同期', '同在设计中心大部门', 'D54 在求助盒子互相帮过忙'],
              ].map(([name, tag, note], index) => (
                <div key={`${tag}-${index}`} className="flex items-center gap-3 rounded-[18px] border border-stone-100 bg-[#FCFBFA] px-3 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[13px] font-black text-stone-500">
                    匿
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-black text-[#1B1C1C]">{name}</div>
                    <div className="text-[10px] font-bold text-stone-400">{tag} · {note}</div>
                  </div>
                </div>
              ))}
            </section>

            <section className="rounded-[24px] border border-stone-100 bg-white p-4 shadow-xs">
              <h4 className="text-[12px] font-black text-[#1B1C1C]">同期大盘</h4>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ['6', '业务中心'],
                  ['18', '实名连接'],
                  ['24', '匿名相遇'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-[18px] bg-[#FAFAFD] px-2 py-3">
                    <div className="text-[16px] font-black text-[#5640DA]">{value}</div>
                    <div className="mt-1 text-[10px] font-bold text-stone-400">{label}</div>
                  </div>
                ))}
              </div>
            </section>

            {isMemoirFinalized && (
              <section className="rounded-[24px] border border-stone-200/80 bg-white p-4.5 shadow-xxs select-none" id="peer-wall-volunteer-card">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-1 text-left">
                    <h3 className="text-[13px] font-black text-stone-850">
                      成为老带新志愿者
                    </h3>
                    <p className="text-[11px] text-stone-405 leading-relaxed font-semibold">
                      开启后，下一批新员工的求助将有机会推送到你的「待我回答」列表。随时可关闭。
                    </p>
                  </div>

                  <ToggleSwitch
                    id="switch-peer-wall-newcomer-volunteer"
                    checked={isAlumniVolunteer}
                    onChange={handleToggleAlumniVolunteer}
                    ariaLabel="成为老带新志愿者"
                  />
                </div>

                {isAlumniVolunteer && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-4 rounded-xl border border-[#E9E5FF] bg-[#FBF9F8] px-3 py-2.5 text-[10.5px] text-[#474555] font-semibold leading-relaxed"
                  >
                    已开启。谢谢你愿意搭把手。后续如果有适合的问题，会推送到你的「待我回答」里。
                  </motion.div>
                )}
              </section>
            )}
          </motion.div>
        )}

        {subView === 'moments-timeline' && (
          <motion.div
            key="memoir-moments-timeline-view"
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -25 }}
            className="font-sans"
          >
            <MemoirMoments 
              onBack={() => setSubView('overview')} 
              toast={toast} 
              onboardingDays={onboardingDays}
            />
          </motion.div>
        )}

        {subView === 'blessings-wall' && (
          <motion.div
            key="memoir-blessings-wall-view"
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -25 }}
            className="font-sans"
          >
            <MemoirBlessing 
              onBack={() => setSubView('overview')} 
              toast={toast} 
              onboardingDays={onboardingDays}
              connectedPeers={connectedPeers}
            />
          </motion.div>
        )}

      </AnimatePresence>

      {sheetPortalTarget && createPortal((
      <AnimatePresence>
        {activeSheet && (
          <motion.div
            key="memoir-bottom-sheet-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col justify-end bg-slate-900/32 backdrop-blur-[2px]"
            onClick={() => setActiveSheet(null)}
          >
            <motion.div
              key={activeSheet}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
              className="relative z-10 max-h-[58%] w-full overflow-hidden rounded-t-[28px] border border-white/80 bg-white shadow-[0_-18px_48px_rgba(15,23,42,0.12)]"
            >
              <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-stone-200" />

              {activeSheet === 'footprint' && (
                <div className="flex max-h-[52vh] flex-col">
                  <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3.5">
                    <div>
                      <h3 className="text-[14px] font-black text-[#1B1C1C]">你的足迹</h3>
                      <p className="mt-1 text-[10.5px] font-semibold text-stone-400">
                        打招呼 {greetingCount} 次 · 求助和答 {helpCount} 次 · 午餐拼桌 {diningCount} 回
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSheet(null)}
                      className="rounded-full border border-stone-100 bg-stone-50 px-3 py-1.5 text-[10.5px] font-black text-stone-500 active:scale-[0.98]"
                    >
                      关闭
                    </button>
                  </div>

                  <div className="overflow-y-auto px-4 py-3.5">
                    <div className="relative space-y-3 border-l border-[#E8E5F4] pl-4">
                      {MEMOIR_FOOTPRINT_RECORDS.map((record) => {
                        const isHidden = hiddenFootprintIds.includes(record.id);
                        const typeLabel = record.type === 'greeting' ? '打招呼' : record.type === 'help' ? '求助和答' : '午餐拼桌';
                        return (
                          <div
                            key={record.id}
                            className={`relative rounded-[18px] border px-3 py-3 transition ${
                              isHidden
                                ? 'border-stone-100 bg-stone-50/80 opacity-55'
                                : 'border-stone-100 bg-white shadow-xxs'
                            }`}
                          >
                            <span className="absolute -left-[22px] top-4 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#5640DA]" />
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="rounded-full bg-[#FBF9F8] px-2 py-0.5 text-[9px] font-black text-[#5640DA]">
                                    D{record.day}
                                  </span>
                                  <span className="text-[9px] font-bold text-stone-400">{typeLabel}</span>
                                </div>
                                <div className="mt-1.5 text-[12px] font-black text-[#1B1C1C]">{record.title}</div>
                                <p className="mt-1 text-[10.5px] font-semibold leading-relaxed text-stone-400">
                                  {record.detail}
                                </p>
                              </div>
                              {!isMemoirFinalized && (
                                <button
                                  type="button"
                                  onClick={() => toggleFootprintRecord(record.id)}
                                  className="shrink-0 rounded-full border border-stone-100 bg-stone-50 p-1.5 text-stone-400 transition hover:bg-white hover:text-[#5640DA] active:scale-[0.96]"
                                  aria-label={isHidden ? '恢复这条足迹' : '隐藏这条足迹'}
                                >
                                  {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeSheet === 'emotion' && (
                <div className="flex max-h-[52vh] flex-col">
                  <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3.5">
                    <div>
                      <h3 className="text-[14px] font-black text-[#1B1C1C]">90 天情绪占比</h3>
                      <p className="mt-1 text-[10.5px] font-semibold text-stone-400">
                        汇总 D1-D90 的工作日轻签，只用于整理你的画卷。
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSheet(null)}
                      className="rounded-full border border-stone-100 bg-stone-50 px-3 py-1.5 text-[10.5px] font-black text-stone-500 active:scale-[0.98]"
                    >
                      关闭
                    </button>
                  </div>

                  <div className="overflow-y-auto px-4 py-3.5 space-y-3.5">
                    <div className="rounded-[22px] border border-stone-100 bg-[#FAFAFD] p-4">
                      <div className="flex items-center gap-5">
                        <div className="relative h-32 w-32 shrink-0 rounded-full border-[10px] border-white shadow-xxs">
                          <div
                            className="absolute inset-0 rounded-full"
                            style={{ background: `conic-gradient(${emotionPieGradient || '#E8E6EF 0% 100%'})` }}
                          />
                          <div className="absolute inset-8 rounded-full bg-[#FAFAFD] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.8)]" />
                          <div className="absolute inset-0 flex items-center justify-center text-center text-[11px] font-black leading-tight text-[#1B1C1C]">
                            <span>
                              {visibleEmotionRecords.length}
                              <span className="block text-[9px] font-bold text-stone-400">次 / 90天</span>
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 space-y-2">
                          {emotionDistribution.map((item) => (
                            <div key={item.label} className="flex items-center justify-between gap-3">
                              <span className="flex items-center gap-2 text-[11px] font-black text-[#1B1C1C]">
                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                {item.label}
                              </span>
                              <span className="text-[10.5px] font-bold text-stone-400">
                                {item.count} 次
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {visibleEmotionRecords.slice().reverse().map((record) => {
                        const isHidden = hiddenEmotionIds.includes(record.id);
                        return (
                          <div
                            key={record.id}
                            className={`flex items-center justify-between gap-3 rounded-[16px] border px-3 py-2.5 transition ${
                              isHidden ? 'border-stone-100 bg-stone-50 opacity-55' : 'border-stone-100 bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: record.color }} />
                              <span className="text-[11px] font-black text-[#1B1C1C]">{record.date}</span>
                              <span className="truncate text-[10.5px] font-semibold text-stone-400">{record.label}</span>
                            </div>
                            {!isMemoirFinalized && 'canHide' in record && record.canHide && (
                              <button
                                type="button"
                                onClick={() => toggleEmotionRecord(record.id)}
                                className="shrink-0 rounded-full border border-[#E7E2FF] bg-[#FBF9F8] px-2.5 py-1 text-[9.5px] font-black text-[#5640DA] active:scale-[0.97]"
                              >
                                {isHidden ? '恢复' : '不在画卷中展示'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      ), sheetPortalTarget)}

      {sheetPortalTarget && createPortal((
        <AnimatePresence>
          {showExportPreview && (
            <motion.div
              key="memoir-export-preview-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[60] flex flex-col bg-slate-900/35 backdrop-blur-[2px]"
              onClick={() => setShowExportPreview(false)}
            >
              <motion.div
                initial={{ y: 24, opacity: 0.96 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 24, opacity: 0.96 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                onClick={(event) => event.stopPropagation()}
                className="mx-3 my-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-white/80 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.16)]"
              >
                <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-4 py-3.5">
                  <div>
                    <h3 className="text-[14px] font-black text-[#1B1C1C]">90 天时光画卷</h3>
                    <p className="mt-1 text-[10.5px] font-semibold text-stone-400">
                      先预览完整长图，满意后再保存
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowExportPreview(false)}
                    className="rounded-full border border-stone-100 bg-stone-50 px-3 py-1.5 text-[10.5px] font-black text-stone-500 active:scale-[0.98]"
                  >
                    关闭
                  </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto bg-[#F7F2EA] px-3 py-4 [scrollbar-gutter:stable]">
                  <div className="mx-auto w-full max-w-[390px]">
                    <MemoirScrollExportPoster {...exportPosterProps} />
                  </div>
                </div>

                <div className="flex shrink-0 gap-2 border-t border-stone-100 p-3">
                  <button
                    type="button"
                    onClick={() => setShowExportPreview(false)}
                    className="flex-1 rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-[11px] font-black text-stone-500 active:scale-[0.98]"
                  >
                    稍后再说
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadExportImage}
                    disabled={isExportingImage}
                    className={`flex-[1.35] rounded-xl py-2.5 text-[11px] font-black active:scale-[0.98] flex items-center justify-center gap-1.5 ${
                      isExportingImage
                        ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                        : 'bg-[#5640DA] text-white shadow-xs cursor-pointer hover:brightness-105'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingImage ? '生成中…' : '保存到本地'}</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      ), sheetPortalTarget)}
    </div>
  );
}
