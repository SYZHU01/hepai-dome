import React, { useState } from 'react';
import { motion } from 'motion/react';

interface InterestTagsPageProps {
  onComplete: (selectedTags: string[]) => void;
  onSkip: () => void;
}

export const INTEREST_TAGS = [
  { id: 'coffee', label: '靠咖啡续命', emoji: '☕' },
  { id: 'game', label: '游戏宅', emoji: '🎮' },
  { id: 'pets', label: '猫狗双全', emoji: '🐱' },
  { id: 'outdoor', label: '户外运动', emoji: '🏃' },
  { id: 'livehouse', label: 'Livehouse', emoji: '🎵' },
  { id: 'food', label: '干饭人', emoji: '🍜' },
  { id: 'tech', label: '技术发烧友', emoji: '💻' },
  { id: 'nap', label: '特长是午睡', emoji: '😴' },
  { id: 'photo', label: '日常记录狂', emoji: '📷' },
  { id: 'boardgame', label: '硬核桌游咖', emoji: '🎲' },
  { id: 'karaoke', label: '麦霸', emoji: '🎤' },
  { id: 'climb', label: '周末攀岩狂', emoji: '🧗' },
  { id: 'other', label: '其他', emoji: '＋' },
];

export default function InterestTagsPage({ onComplete, onSkip }: InterestTagsPageProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [isCustomInputOpen, setIsCustomInputOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');

  const toggleTag = (id: string) => {
    if (id === 'other') {
      setIsCustomInputOpen(true);
      return;
    }
    setSelectedIds((prev) => (
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    ));
  };

  const selectedTags = INTEREST_TAGS
    .filter((tag) => selectedIds.includes(tag.id))
    .map((tag) => tag.label)
    .concat(customTags);

  const addCustomTag = () => {
    const nextTag = customInput.trim().replace(/\s+/g, ' ').slice(0, 12);
    if (!nextTag || nextTag === '其他' || selectedTags.includes(nextTag)) return;
    setCustomTags((prev) => [...prev, nextTag]);
    setCustomInput('');
    setIsCustomInputOpen(false);
  };

  return (
    <div className="flex min-h-0 flex-1 w-full items-center justify-center px-4 py-6 sm:px-8 sm:py-10 select-none">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.06 }}
        className="w-full max-w-[420px] rounded-[22px] border border-[#E7E2FF] bg-white p-5 shadow-[0_18px_46px_rgba(15,23,42,0.08)] sm:max-w-[560px] sm:rounded-[28px] sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3 sm:mb-5">
          <h2 className="text-left text-[17px] font-black leading-snug tracking-tight text-slate-900 sm:text-[20px]">
            选几个你感兴趣的
          </h2>
          {selectedTags.length > 0 && (
            <span className="shrink-0 rounded-full bg-[#E4DFFF] px-2.5 py-1 text-[10px] font-black text-[#5640DA] sm:text-[11px]">
              已选 {selectedTags.length} 个
            </span>
          )}
        </div>

        {customTags.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {customTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setCustomTags((prev) => prev.filter((item) => item !== tag))}
                className="rounded-full border border-[#5640DA] bg-[#5640DA] px-2.5 py-1 text-[10px] font-black text-white sm:text-[11px]"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {INTEREST_TAGS.map((tag) => {
            const isSelected = selectedIds.includes(tag.id) || (tag.id === 'other' && isCustomInputOpen);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-[14px] border px-1.5 py-2 text-[11px] font-bold leading-tight transition-all sm:min-h-[58px] sm:text-[12px] ${
                  isSelected
                    ? 'border-[#5640DA] bg-[#5640DA] text-white shadow-[0_6px_14px_rgba(86,64,218,0.16)]'
                    : 'border-[#ECEAF4] bg-[#FAFAFD] text-[#1B1C1C] hover:border-[#DCD7FF] hover:bg-[#F8F6FF]'
                }`}
              >
                <span className="text-[15px] leading-none sm:text-[16px]">{tag.emoji}</span>
                <span className="text-center">{tag.label}</span>
              </button>
            );
          })}
        </div>

        {isCustomInputOpen && (
          <div className="mt-3 grid grid-cols-[1fr_auto] gap-2 rounded-[16px] border border-[#E7E2FF] bg-[#FAFAFD] p-2">
            <input
              value={customInput}
              onChange={(event) => setCustomInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') addCustomTag();
              }}
              maxLength={12}
              placeholder="写一个你的兴趣"
              className="min-w-0 rounded-[12px] border border-[#ECEAF4] bg-white px-3 py-2 text-[12px] font-semibold text-[#1B1C1C] outline-none placeholder:text-stone-300 focus:border-[#5640DA]"
            />
            <button
              type="button"
              onClick={addCustomTag}
              className="rounded-[12px] bg-[#5640DA] px-3.5 py-2 text-[12px] font-black text-white transition hover:brightness-105 active:scale-[0.98]"
            >
              添加
            </button>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3">
          <button
            type="button"
            onClick={onSkip}
            className="rounded-[14px] border border-[#DCD7FF] bg-white px-4 py-3 text-[13px] font-black text-[#5640DA] transition-all hover:bg-[#F8F6FF] active:scale-[0.98] sm:py-3.5 sm:text-[14px]"
          >
            跳过
          </button>
          <button
            type="button"
            onClick={() => onComplete(selectedTags)}
            className="rounded-[14px] border border-[#5640DA] bg-[#5640DA] px-4 py-3 text-[13px] font-black text-white shadow-[0_8px_18px_rgba(86,64,218,0.16)] transition-all hover:brightness-105 active:scale-[0.98] sm:py-3.5 sm:text-[14px]"
          >
            完成
          </button>
        </div>
      </motion.div>
    </div>
  );
}
