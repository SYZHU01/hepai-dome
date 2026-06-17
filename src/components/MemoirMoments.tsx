import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trash2, EyeOff, Eye, Calendar, MapPin,
  RefreshCw
} from 'lucide-react';
import HepaiIcon from './HepaiIcon';

export interface MomentItem {
  id: string;
  day: number;
  date: string;
  eventType: string; // e.g., "午餐拼桌", "搭手协作", "雨中漫步"
  location: string;
  isRealConnection: boolean; // privacy indicator
  anonymousText: string;     // rendering text for isRealConnection === false
  realConnectionText: string;// rendering text for isRealConnection === true
  userNote: string;          // user's custom handwritten text
  sealedNote: string;        // finalized note fallback for day 90 demo state
  isHidden: boolean;         // user selected to hide it
  avatarEmoji: string;       // cute profile avatar representative
}

export const INITIAL_MOMENTS: MomentItem[] = [
  {
    id: 'm-day-2',
    day: 2,
    date: '2026-03-03',
    eventType: '相识',
    location: '同频卡片',
    isRealConnection: true,
    anonymousText: '在同频卡片里，和一位喜欢「硬核桌游咖」的同期打了第一次招呼',
    realConnectionText: '在「同频圈」里和商业化团队的 Kevin 打了第一次招呼',
    userNote: '',
    sealedNote: '消息发出去前还有点拘谨，对方的回复却很轻松。原来交到同好，可以这么快。',
    isHidden: false,
    avatarEmoji: '友'
  },
  {
    id: 'm-day-3',
    day: 3,
    date: '2026-03-04',
    eventType: '拼桌',
    location: '3号食堂·川渝麻辣香锅',
    isRealConnection: false,
    anonymousText: '第一次在「午餐搭子」里拼桌，和几位同期同桌吃了麻辣香锅',
    realConnectionText: '第一次在「午餐搭子」里拼桌，和几位同期同桌吃了麻辣香锅',
    userNote: '',
    sealedNote: '到了餐厅说「找和·拍拼桌的」时还有点笨拙，但饭桌上的闲聊比想象自然。散场时，好像已经不那么新了。',
    isHidden: false,
    avatarEmoji: '饭'
  },
  {
    id: 'm-day-5',
    day: 5,
    date: '2026-03-06',
    eventType: '破冰',
    location: '求助盒子',
    isRealConnection: false,
    anonymousText: '首次在「求助盒子」发出一个问题',
    realConnectionText: '首次在「求助盒子」发出一个问题',
    userNote: '',
    sealedNote: '那天问题写得很短，发出去前还是犹豫了一下。后来发现，有人愿意认真回答这件事，本身就让人安心。',
    isHidden: false,
    avatarEmoji: '问'
  },
  {
    id: 'm-day-6',
    day: 6,
    date: '2026-03-07',
    eventType: '回响',
    location: '研发中心',
    isRealConnection: false,
    anonymousText: '你的求助收到了第一条来自「研发中心」同期的解答',
    realConnectionText: '你的求助收到了第一条来自「研发中心」同期的解答',
    userNote: '',
    sealedNote: '看到第一条回答时，突然觉得自己不是一个人在摸索。那句解释很简单，但刚好把我卡住的地方接住了。',
    isHidden: false,
    avatarEmoji: '答'
  },
  {
    id: 'm-day-10',
    day: 10,
    date: '2026-03-11',
    eventType: '融入',
    location: '设计部周会',
    isRealConnection: true,
    anonymousText: '首次接入「设计部」周会日程',
    realConnectionText: '首次接入「设计部」周会日程',
    userNote: '',
    sealedNote: '第一次坐进周会，很多词还不熟，只能一边听一边记。现在回看，那天像是真正走进团队的一小步。',
    isHidden: false,
    avatarEmoji: '会'
  },
  {
    id: 'm-day-28',
    day: 28,
    date: '2026-03-29',
    eventType: '饭局',
    location: '附近商圈餐厅',
    isRealConnection: false,
    anonymousText: '在「午餐搭子」匿名组局里，和设计中心的一位同期同桌吃了顿饭',
    realConnectionText: '在「午餐拼桌」里，和设计中心的一位同期同桌吃了顿饭',
    userNote: '',
    sealedNote: '没有交换太多部门细节，只聊了各自最近在看什么剧。临走时约定，下次还约。',
    isHidden: false,
    avatarEmoji: '聚'
  },
  {
    id: 'm-day-35',
    day: 35,
    date: '2026-04-05',
    eventType: '互助',
    location: '求助盒子',
    isRealConnection: false,
    anonymousText: '首次作为解答者，在「求助盒子」帮助了同期伙伴',
    realConnectionText: '首次作为解答者，在「求助盒子」帮助了同期伙伴',
    userNote: '',
    sealedNote: '原来自己也能帮上别人。回答不长，但把自己踩过的坑讲清楚了，心里很踏实。',
    isHidden: false,
    avatarEmoji: '助'
  },
  {
    id: 'm-day-42',
    day: 42,
    date: '2026-04-12',
    eventType: '奋战',
    location: '系统协同审批',
    isRealConnection: true,
    anonymousText: '记录到一次 21:00 后的系统协同审批',
    realConnectionText: '记录到一次 21:00 后的系统协同审批',
    userNote: '',
    sealedNote: '那晚有点累，但大家都在把事情往前推。结束后走出楼门，风很安静。',
    isHidden: false,
    avatarEmoji: '夜'
  },
  {
    id: 'm-day-70',
    day: 70,
    date: '2026-05-10',
    eventType: '跨越',
    location: '业务中心覆盖',
    isRealConnection: false,
    anonymousText: '你在和·拍上的足迹，已覆盖公司 5 个不同的业务中心',
    realConnectionText: '你在和·拍上的足迹，已覆盖公司 5 个不同的业务中心',
    userNote: '',
    sealedNote: '刚来时只认识身边几个人，后来慢慢知道，每个中心都有愿意搭把手的人。',
    isHidden: false,
    avatarEmoji: '域'
  },
  {
    id: 'm-day-84',
    day: 84,
    date: '2026-05-24',
    eventType: '惊喜',
    location: '同期留言',
    isRealConnection: false,
    anonymousText: '收到了第一封写给你的转正留言，待第 90 天解锁',
    realConnectionText: '收到了第一封写给你的转正留言，待第 90 天解锁',
    userNote: '',
    sealedNote: '知道有人悄悄留下了一句话，心里有一点期待。希望第 90 天打开时，能记得今天这种感觉。',
    isHidden: false,
    avatarEmoji: '留'
  }
];

interface MemoirMomentsProps {
  onBack: () => void;
  toast: (msg: string) => void;
  onboardingDays: number;
}

export default function MemoirMoments({ onBack, toast, onboardingDays }: MemoirMomentsProps) {
  const [moments, setMoments] = useState<MomentItem[]>(INITIAL_MOMENTS);
  const isFinalized = onboardingDays >= 90;
  const pendingNoteCount = moments.filter((item) => !item.userNote.trim()).length;
  
  // Keep track of which card is currently focusing/editing the textarea
  const [activeEditorId, setActiveEditorId] = useState<string | null>(null);

  // Temporary note text for active editor state to prevent lag
  const [draftNoteText, setDraftNoteText] = useState<string>('');

  const startEditing = (id: string, currentVal: string) => {
    setActiveEditorId(id);
    setDraftNoteText(currentVal);
  };

  const saveEditing = (id: string) => {
    setMoments(prev => prev.map(m => {
      if (m.id === id) {
        return { ...m, userNote: draftNoteText };
      }
      return m;
    }));
    setActiveEditorId(null);
    toast('你的回忆已保存。');
  };

  const toggleHideCard = (id: string, currentHidden: boolean) => {
    setMoments(prev => prev.map(m => {
      if (m.id === id) {
        return { ...m, isHidden: !currentHidden };
      }
      return m;
    }));
    
    if (!currentHidden) {
      toast('已隐藏这条记录。');
    } else {
      toast('已恢复这条记录。');
    }
  };

  const handleDeleteCard = (id: string) => {
    setMoments(prev => prev.filter(m => m.id !== id));
    toast('已删除这条记录。');
  };

  const resetAllMoments = () => {
    setMoments(INITIAL_MOMENTS);
    setActiveEditorId(null);
    toast('手账轨迹已恢复。');
  };

  return (
    <div className="w-full text-left font-sans select-none" id="memoir-moments-wrapper">
      
      {/* 1. Header Navigation Bar */}
      <div className="flex items-center justify-between pb-4.5 mb-4 border-b border-stone-200/80">
        <button 
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-black text-stone-600 hover:text-stone-900 transition-all cursor-pointer bg-white px-3 py-2 rounded-xl border border-stone-200/60 shadow-xxs active:scale-97"
          id="btn-moments-back-to-overview"
        >
          <HepaiIcon name="back" className="text-[14px]" />
          <span>返回时光总览</span>
        </button>

        <div className="flex items-center gap-2">
          {!isFinalized && moments.length < INITIAL_MOMENTS.length && (
            <button
              type="button"
              onClick={resetAllMoments}
              className="p-2 bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-800 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-[10.5px] font-bold border border-stone-200/30"
              title="重置全量时间轴"
            >
              <RefreshCw className="w-3 h-3" />
              <span>复原大纲</span>
            </button>
          )}
          {!isFinalized && (
            <span className="text-[10px] bg-[#FAF5FF] rounded-full py-1 px-2.5 text-[#5640DA] border border-[#DDD9FF] font-black flex items-center gap-1.5">
              <HepaiIcon name="moments-book" className="text-[12px]" />
              <span>待写回忆 {pendingNoteCount}/{moments.length}</span>
            </span>
          )}
        </div>
      </div>

      <div className="mb-5 rounded-[22px] border border-[#DDDDF2] bg-[#FCFBFA] p-4 text-left">
        <h4 className="text-[14px] font-black text-[#5C52A3]">专属手账轨迹</h4>
        <p className="mt-1 text-[10.5px] font-semibold leading-relaxed text-[#5640DA]/70">
          {isFinalized ? '这些节点已定档，可上下翻阅。' : '为这些时刻写回忆。'}
        </p>
      </div>

      {/* Main TimeLine Content */}
      <div className="relative pl-6 space-y-7 border-l-2 border-dashed border-[#DDD9FF] py-1" id="timeline-container">
        
        {moments.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-stone-200/50 p-10 text-center text-stone-400 space-y-2 mt-2">
            <p className="text-xs font-bold text-stone-500">所有的珍贵瞬间已被全部移除</p>
            <p className="text-[10px] text-stone-400">点击右上角「复原大纲」一键缝补回归</p>
          </div>
        ) : (
          moments.map((item) => {
            const isEditing = activeEditorId === item.id;
            const displayedPrivateNote = item.userNote.trim() || (isFinalized ? item.sealedNote : '');
            
            return (
              <motion.div 
                key={item.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative"
              >
                
                {/* 1. Timeline Dot Node marker */}
                <div className="absolute -left-[33px] top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#DDD9FF] bg-white shadow-xs focus:outline-none">
                  <span className="h-2 w-2 rounded-full bg-[#5640DA]" />
                </div>

                {/* Day Indicator Flag Left side */}
                <div className="absolute -left-[30px] top-13 text-[10px] font-mono font-extrabold text-[#5640DA] bg-[#FAF5FF] border border-purple-100 rounded-full px-1.5 scale-90 select-none">
                  D{item.day}
                </div>

                {/* 2. Recall Card Container (MomentCard) */}
                <div 
                  className={`relative rounded-[22px] border p-4.5 transition-all duration-300 shadow-xxs overflow-hidden ${
                    item.isHidden 
                      ? 'bg-stone-50/70 border-stone-200 opacity-60' 
                      : 'bg-[#FCFBFA] hover:bg-white border-[#DDDDF2]'
                  }`}
                  id={`moment-card-${item.id}`}
                >
                  
                  {/* Kraft decorative tab header style */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#DDD9FF]/50 via-[#FAF5FF] to-[#DDD9FF]/30" />
                  
                  {/* Hidden overlay hint if isHidden */}
                  {item.isHidden && (
                    <div className="absolute inset-0 bg-stone-100/40 backdrop-blur-xxs pointer-events-none flex items-center justify-center select-none z-10">
                      <div className="bg-stone-800/85 text-stone-100 text-[10.5px] font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm">
                        <EyeOff className="w-3.5 h-3.5 text-stone-300" />
                        <span>已隐藏时光画卷（图片导出时将不包含此段）</span>
                      </div>
                    </div>
                  )}

                  {/* Header Row: Emoji representation + Readonly Skeleton metadata */}
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EDE9FF]">
                    {/* Fact Skeleton */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F1F3FB] text-[10px] font-black text-[#5640DA]">
                          {item.avatarEmoji}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12px] font-black text-[#5C5C7A] bg-[#F1F3FB] py-0.5 px-2 rounded-md">
                            {item.eventType}
                          </span>
                          
                          <span className="text-[10px] text-stone-400 font-mono flex items-center gap-0.5 font-bold">
                            <Calendar className="w-3 h-3" />
                            {item.date}
                          </span>
                        </div>
                      </div>

                      {/* Geographic location */}
                      <span className="text-[10px] text-[#787586] font-extrabold flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#A39EB8] shrink-0" />
                        {item.location}
                      </span>
                    </div>

                    {/* Day stamp display badge */}
                    <div className="shrink-0 flex flex-col items-end">
                      <span className="text-[10px] font-mono text-stone-400 font-extrabold bg-stone-100/60 border border-stone-200 py-0.5 px-2 rounded-lg">
                        入职第 {item.day} 天
                      </span>
                    </div>
                  </div>

                  {/* 3. CORE CORE REQUIREMENT: PRIVACY-BASED CONNECTION DESCRIPTION */}
                  <div className="my-3 py-1 select-text">
                    <span className="text-[9.5px] uppercase font-mono text-[#A62B2B] bg-rose-50 border border-rose-100/80 px-2 py-0.5 rounded-md font-extrabold inline-block mb-1.5">
                      {item.isRealConnection ? '实名连接' : '匿名相遇'}
                    </span>
                    
                    <h4 className="text-[13px] font-black text-stone-800 leading-snug">
                      {item.isRealConnection ? item.realConnectionText : item.anonymousText}
                    </h4>
                  </div>

                  {/* 4. USER HANDWRITTEN RECALL AREA (UserNoteEditor) */}
                  <div className="mt-2 text-left bg-white/70 border border-stone-200/50 p-3 rounded-xl">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10.5px] font-bold text-stone-500">写回忆</span>
                      
                      {!isFinalized && !isEditing && item.userNote && (
                        <button
                          type="button"
                          onClick={() => startEditing(item.id, item.userNote)}
                          className="text-[10px] text-[#5640DA] font-black hover:underline cursor-pointer"
                        >
                          写回忆
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={draftNoteText}
                          onChange={(e) => setDraftNoteText(e.target.value)}
                          placeholder="写下你对这个时刻的回忆..."
                          className="w-full text-[11.5px] p-2 bg-white rounded-lg border border-[#DDDDF2] focus:border-[#5640DA] focus:ring-1 focus:ring-[#DDD9FF] text-stone-800 placeholder-stone-400 font-medium resize-none focus:outline-none"
                          maxLength={300}
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setActiveEditorId(null)}
                            className="text-[10px] text-stone-400 font-bold bg-[#FAF9F5] hover:bg-stone-100 px-3 py-1 rounded-md border border-stone-200/60 cursor-pointer"
                          >
                            取消
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEditing(item.id)}
                            className="text-[10px] text-white font-black bg-emerald-600 hover:brightness-105 px-3 py-1 rounded-md shadow-xs flex items-center gap-0.5 cursor-pointer"
                          >
                            <HepaiIcon name="join" className="text-[12px]" toneClassName="text-white" />
                            <span>封笔锁定</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        {displayedPrivateNote ? (
                          <p className={`whitespace-pre-wrap border-l-2 border-stone-200 pl-2.5 font-semibold leading-relaxed text-stone-700 ${
                            isFinalized ? 'text-[12.5px] tracking-wide' : 'text-[11.5px] italic'
                          }`}>
                            “{displayedPrivateNote}”
                          </p>
                        ) : isFinalized ? (
                          <p className="text-[11px] font-semibold leading-relaxed text-stone-300">
                            这一刻还没有写回忆。
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing(item.id, '')}
                            className="text-[11px] text-stone-400 hover:text-[#5640DA] font-semibold cursor-pointer bg-[#FAF5FF]/50 hover:bg-[#FAF5FF] py-1.5 px-3 rounded-lg border border-[#DDDDF2] w-full justify-start transition-colors"
                          >
                            写回忆
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 5. ACTION CONTROL BAR */}
                  {!isFinalized && (
                  <div className="mt-3.5 pt-3.5 border-t border-dashed border-[#EDE9FF] flex items-center justify-between text-[11px] text-stone-500 font-bold">
                    
                    {/* Hide Button toggle */}
                    <button
                      type="button"
                      onClick={() => toggleHideCard(item.id, item.isHidden)}
                      className="hover:text-stone-800 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      {item.isHidden ? (
                        <>
                          <Eye className="w-3.5 h-3.5 text-stone-400" />
                          <span>撤销隐藏</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-stone-400" />
                          <span>隐藏</span>
                        </>
                      )}
                    </button>

                    {/* Write text editor shortcut */}
                    <button
                      type="button"
                      onClick={() => startEditing(item.id, item.userNote)}
                      className="hover:text-[#5640DA] transition-colors cursor-pointer text-[#5640DA]/80"
                    >
                      写回忆
                    </button>

                    {/* Delete permanently from layout list */}
                    <button
                      type="button"
                      onClick={() => handleDeleteCard(item.id)}
                      className="hover:text-red-500 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-stone-400" />
                      <span>删除</span>
                    </button>

                  </div>
                  )}

                </div>
              </motion.div>
            );
          })
        )}

      </div>

      {/* Aesthetic clean summary bar */}
      <div className="mt-8 bg-[#FCFBFA] border border-[#DDDDF2] rounded-2xl p-4 text-center select-none" id="moments-timeline-footer">
        <h5 className="text-[12px] font-black text-[#5C52A3]">
          关键时刻手账
        </h5>
        <p className="text-[10px] text-[#5640DA]/60 mt-1">
          {isFinalized ? '这份时间轴已完成定档。' : '这些记录会持续整理到第 90 天。'}
        </p>
      </div>

    </div>
  );
}
