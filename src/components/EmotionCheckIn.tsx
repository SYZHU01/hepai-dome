/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info } from 'lucide-react';
import { EmotionType, EmotionItem } from '../types';
import HepaiIcon from './HepaiIcon';

export const EMOTIONS: EmotionItem[] = [
  {
    type: 'green',
    label: '充电中',
    desc: '今天状态在线，电量充足。',
    color: '#10B981', // Emerald
    bgClass: 'bg-emerald-500',
    emoji: '🟢'
  },
  {
    type: 'yellow',
    label: '在路上',
    desc: '普普通通的一天，按部就班。',
    color: '#F59E0B', // Amber
    bgClass: 'bg-amber-400',
    emoji: '🟡'
  },
  {
    type: 'orange',
    label: '有点累',
    desc: '消耗有点大，今天辛苦了。',
    color: '#F97316', // Orange
    bgClass: 'bg-orange-400',
    emoji: '🟠'
  },
  {
    type: 'blue',
    label: '想躲一会儿',
    desc: '情绪水位偏低，需要静一静。',
    color: '#3B82F6', // Blue
    bgClass: 'bg-blue-400',
    emoji: '🔵'
  },
  {
    type: 'gray',
    label: '不想说',
    desc: '不想表达，不评论今天。',
    color: '#6B7280', // Gray
    bgClass: 'bg-gray-400',
    emoji: '⚪'
  },
];

const getEmotionColorClass = (type: EmotionType) => {
  switch (type) {
    case 'green':
      return 'bg-[#10B981]';
    case 'yellow':
      return 'bg-[#F59E0B]';
    case 'orange':
      return 'bg-[#F97316]';
    case 'blue':
      return 'bg-[#3B82F6]';
    case 'gray':
      return 'bg-[#8B93A3]';
  }
};

function EmotionFaceIcon({
  type,
  size = 'md',
  muted = false,
}: {
  type?: EmotionType | null;
  size?: 'sm' | 'md' | 'lg';
  muted?: boolean;
}) {
  const sizeClass = size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';
  const dotColor = muted || !type ? 'bg-[#EEF0F4]' : getEmotionColorClass(type);

  return (
    <span className={`inline-flex ${sizeClass} shrink-0 rounded-full ${dotColor}`} />
  );
}

const WEEKDAY_LABELS = ['周一', '周二', '周三', '周四', '周五'];
const WORKDAY_MOOD_TYPES: EmotionType[] = [
  'green',
  'yellow',
  'green',
  'orange',
  'blue',
  'yellow',
  'green',
  'gray',
  'orange',
  'green',
  'yellow',
  'blue',
];

const getCycleWeekday = (day: number) => ((Math.max(day, 1) - 1) % 7) + 1;
const isWorkday = (day: number) => getCycleWeekday(day) <= 5;
const getWeekStartDay = (day: number) => Math.max(day, 1) - (getCycleWeekday(day) - 1);
const getSampleMoodForDay = (day: number) => WORKDAY_MOOD_TYPES[(Math.max(day, 1) - 1) % WORKDAY_MOOD_TYPES.length];

interface EmotionCheckInProps {
  selectedEmotion?: EmotionType | null;
  dailySelections?: Record<number, EmotionType>;
  onSelectEmotion?: (emotion: EmotionType) => void;
  onboardingDays?: number;
}

export default function EmotionCheckIn({
  selectedEmotion: externalSelectedEmotion,
  dailySelections: externalDailySelections,
  onSelectEmotion,
  onboardingDays = 15,
}: EmotionCheckInProps) {
  const [internalSelectedEmotion, setInternalSelectedEmotion] = useState<EmotionType | null>(null);
  const selectedEmotion = externalSelectedEmotion ?? internalSelectedEmotion;
  const [historyTab, setHistoryTab] = useState<'7days' | '30days'>('7days');
  const safeOnboardingDay = Math.max(1, Math.min(90, onboardingDays));
  const [internalDailySelections, setInternalDailySelections] = useState<Record<number, EmotionType>>({});
  const dailySelections = externalDailySelections ?? internalDailySelections;

  const [showHistory, setShowHistory] = useState(false);
  const [hovered30Day, setHovered30Day] = useState<{ day: number; type: EmotionType } | null>(null);

  const handleSelect = (type: EmotionType) => {
    if (externalDailySelections === undefined) {
      setInternalSelectedEmotion(type);
      setInternalDailySelections((prev) => ({ ...prev, [safeOnboardingDay]: type }));
    }
    onSelectEmotion?.(type);
  };

  const currentEmotionItem = EMOTIONS.find(e => e.type === selectedEmotion);
  const weeklyMoodTrail = useMemo(() => {
    const weekStartDay = getWeekStartDay(safeOnboardingDay);
    return WEEKDAY_LABELS.map((weekday, index) => {
      const day = weekStartDay + index;
      const isFuture = day > safeOnboardingDay;
      const type = isFuture ? null : (dailySelections[day] ?? (day === safeOnboardingDay ? selectedEmotion : null) ?? getSampleMoodForDay(day));
      return { day, weekday, type, isFuture };
    }).filter(item => item.day >= 1);
  }, [dailySelections, safeOnboardingDay, selectedEmotion]);

  const workdayCalendarCells = useMemo(() => {
    const cells: { day: number; weekday: string; type: EmotionType | null; isFuture: boolean }[] = [];
    for (let day = 1; day <= 30; day += 1) {
      if (!isWorkday(day)) continue;
      const weekday = WEEKDAY_LABELS[getCycleWeekday(day) - 1];
      const isFuture = day > safeOnboardingDay;
      const type = isFuture ? null : (dailySelections[day] ?? (day === safeOnboardingDay ? selectedEmotion : null) ?? getSampleMoodForDay(day));
      cells.push({ day, weekday, type, isFuture });
    }
    return cells;
  }, [dailySelections, safeOnboardingDay, selectedEmotion]);

  return (
    <div className="mt-4 w-full overflow-hidden rounded-[24px] border border-gray-100 bg-white p-5 text-left shadow-sm">
      {/* Title Header with Security Prompts */}
      <div className="mb-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 text-[15px] font-black tracking-tight text-[var(--hp-on-surface)]">
            你今天过得怎么样？
          </h3>

          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-[var(--hp-primary)] transition-colors hover:text-[var(--hp-primary-strong)]"
          >
            {showHistory ? '收起足迹' : '情绪足迹'}
            <HepaiIcon
              name="expand"
              className={`text-[1em] leading-none transition-transform duration-200 ${showHistory ? 'rotate-180' : ''}`}
              toneClassName="text-[var(--hp-primary)]"
              style={{ fontVariationSettings: "'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 20" }}
            />
          </button>
        </div>

        <p className="mt-1 text-[10px] font-medium leading-none text-[var(--hp-outline)]">
          仅自己可见
        </p>
      </div>

      {/* Mood Face Grid */}
      <div className="grid grid-cols-5 gap-1.5 mb-4">
        {EMOTIONS.map(emotion => {
          const isSelected = selectedEmotion === emotion.type;
          return (
            <button
              key={emotion.type}
              onClick={() => handleSelect(emotion.type)}
              type="button"
              className={`group flex flex-col items-center justify-center py-2.5 px-0.5 rounded-[16px] cursor-pointer relative border-2 transition-[transform,border-color,background-color] duration-150 ease-in active:scale-[0.95] active:ease-out ${
                isSelected 
                  ? 'bg-slate-50 border-[#C4B5FD]' 
                  : 'bg-slate-50/50 hover:bg-slate-50 border-slate-100'
              }`}
            >
              <span className="mb-1.5 transition-[filter] duration-150 ease-in group-active:brightness-90 group-active:ease-out">
                <EmotionFaceIcon type={emotion.type} size="md" />
              </span>
              <span className="text-[9.5px] font-extrabold text-gray-600 whitespace-nowrap overflow-hidden text-ellipsis w-full text-center">
                {emotion.label}
              </span>
              
              <div
                className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white bg-[#5640DA] transition-opacity duration-150 ease-in ${
                  isSelected ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div>
        {!showHistory && currentEmotionItem && (
          <div
            className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-gray-600 flex items-start gap-2"
          >
            <Info className="w-4 h-4 text-[#5640DA] mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-gray-700">
                你签到了「{currentEmotionItem.label}」
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {currentEmotionItem.desc}
              </p>
            </div>
          </div>
        )}

        {/* Emotion curve visualization */}
        <div
          aria-hidden={!showHistory}
          className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out ${
            showHistory ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="overflow-hidden border-t border-dashed border-gray-100 pt-3.5">
            {/* Header Switch for 7 days vs 30 days */}
            <div className="flex items-center justify-end mb-3.5 select-none">
              {/* Toggle controls */}
              <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200/40 text-[9.5px]">
                <button
                  type="button"
                  onClick={() => setHistoryTab('7days')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
                    historyTab === '7days' ? 'bg-white text-[#5640DA] shadow-xs' : 'text-stone-400'
                  }`}
                >
                  本周足迹
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTab('30days')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
                    historyTab === '30days' ? 'bg-white text-[#5640DA] shadow-xs' : 'text-stone-400'
                  }`}
                >
                  30天回顾
                </button>
              </div>
            </div>

            <AnimatePresence mode="sync" initial={false}>
              {/* === TAB A: 7 DAYS EQUAL CAPSULES === */}
              {historyTab === '7days' && (
                <motion.div
                  key="7days-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-2.5"
                >
                  <p className="text-[9.5px] text-stone-400">本周心情足迹：</p>
                  <div className="grid grid-cols-5 gap-2 rounded-2xl border border-slate-100 bg-white p-3 select-none">
                    {weeklyMoodTrail.map((h) => {
                      const emotionObj = h.type ? EMOTIONS.find(e => e.type === h.type) : null;
                      return (
                        <div key={h.day} className="flex flex-col items-center gap-1.5">
                          <div
                            data-testid="emotion-week-capsule"
                            aria-label={`D${h.day} ${h.weekday}${emotionObj ? ` ${emotionObj.label}` : ''}`}
                            className="flex h-8 w-full items-center justify-center"
                          >
                            <EmotionFaceIcon type={h.type} muted={h.isFuture} size="md" />
                          </div>
                          <span className="text-[9px] font-semibold text-gray-400">{h.weekday}</span>
                          <span className="text-[8px] font-mono text-gray-300">D{h.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* === TAB B: 30 DAYS NATURAL CALENDAR GRID === */}
              {historyTab === '30days' && (
                <motion.div
                  key="30days-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-3.5"
                >
                  <div className="rounded-2xl border border-stone-200/40 bg-white p-3">
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-[10px] font-extrabold text-[#5640DA]">30天心情日历</span>
                      <span className="text-[8.5px] text-stone-400">
                        {hovered30Day ? `D${hovered30Day.day} · ${EMOTIONS.find(e => e.type === hovered30Day.type)?.label}` : '点击圆点查看详情'}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 text-center text-[8.5px] font-bold text-stone-400 mb-2">
                      {WEEKDAY_LABELS.map(day => (
                        <span key={day}>{day}</span>
                      ))}
                    </div>

                    <div className="grid grid-cols-5 gap-x-2 gap-y-2.5 select-none">
                      {workdayCalendarCells.map((cell) => {
                        if (!cell.type) {
                          return (
                            <div
                              key={`empty-${cell.day}`}
                              data-testid="emotion-calendar-cell"
                              className="flex min-h-[42px] flex-col items-center justify-start gap-0.5"
                            >
                              <EmotionFaceIcon muted size="sm" />
                              <span className="text-[8px] font-black text-stone-300">D{cell.day}</span>
                            </div>
                          );
                        }

                        const emotionObj = EMOTIONS.find(e => e.type === cell.type) || EMOTIONS[4];
                        return (
                          <div
                            key={cell.day}
                            data-testid="emotion-calendar-cell"
                            aria-label={`D${cell.day} ${cell.weekday} ${emotionObj.label}`}
                            onMouseEnter={() => setHovered30Day({ day: cell.day, type: cell.type as EmotionType })}
                            onMouseLeave={() => setHovered30Day(null)}
                            onClick={() => setHovered30Day({ day: cell.day, type: cell.type as EmotionType })}
                            className="flex min-h-[42px] cursor-pointer flex-col items-center justify-start gap-0.5 transition-transform active:scale-95"
                          >
                            <EmotionFaceIcon type={cell.type} size="sm" />
                            <span className="text-[8px] font-black text-stone-400">D{cell.day}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-[9px] text-[#A3AED0] text-center italic mt-2.5">
              * “我不必时刻积极，允许自己有个不完美但安宁的下午。”
            </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
