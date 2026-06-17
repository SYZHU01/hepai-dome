/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { Calendar } from 'lucide-react';
import { CardData } from '../types';
import HepaiIcon from './HepaiIcon';

interface InfoCardProps {
  card: CardData;
  onAction: (cardId: string) => void;
  onboardingDays?: number;
}

function InfoCard({
  card,
  onAction,
  onboardingDays = 15,
}: InfoCardProps) {
  // Status Check: Was the card acted upon (CompletedState)?
  const isCompleted = card.status === 'acted';

  const handleJoinCalendar = () => {
    if (isCompleted) return;
    onAction(card.id);
  };
  const isMemoirPreview = card.id.includes('daily-memoir-preview') || card.badge === '时光画卷';

  return (
    <div
      className={`w-full rounded-[24px] p-5 flex flex-col justify-between relative overflow-hidden ${
        isCompleted
          ? 'bg-[#FCFAF7] border border-[#E4E2E2] shadow-xs opacity-[0.72]'
          : 'bg-[#FFF3E3] border border-[#FFE4C4]/80 shadow-[0_12px_32px_rgba(217,119,6,0.06)]'
      }`}
      id="info-card-container"
    >
      {/* 1. TOP HEADER (【顶部卡头】) */}
      <div className="flex items-center justify-between mb-4.5 select-none shrink-0 w-full">
        {/* Left-side Label Badge in Orange Capsule design */}
        <div className="px-3 py-1 rounded-full bg-[#845000]/10 text-[#845000] text-[11.5px] font-black flex items-center gap-1.5 shadow-sm">
          <Calendar className="w-3.5 h-3.5" />
          <span>{isMemoirPreview ? '时光画卷' : '部门动态'}</span>
        </div>
      </div>

      {/* 2. CARD CONTENT (【卡片正文】) */}
      <div className="text-[15px] leading-[1.7] text-[#1B1C1C] font-medium text-left pr-1 select-none flex-grow">
        {card.content}
      </div>

      {/* 3. BOTTOM AREA (【底部交互区】) */}
      <div className="mt-5 shrink-0 w-full">
        {!isCompleted ? (
          /* InfoCard_DefaultState: Single action button, occupied full width, brand violet color */
          <button
            type="button"
            onClick={handleJoinCalendar}
            className="w-full py-3 px-4 rounded-[12px] bg-[#5640DA] hover:bg-[#705CF4] hover:brightness-105 active:scale-97 text-white font-black text-sm transition-all shadow-[0_8px_20px_-4px_rgba(86,64,218,0.35)] flex items-center justify-center gap-1.5 cursor-pointer select-none"
            id="btn-info-action"
          >
            <HepaiIcon name="add" className="text-[16px]" toneClassName="text-white" />
            <span>{isMemoirPreview ? card.primaryBtnText : '加入日历'}</span>
          </button>
        ) : (
          /* InfoCard_CompletedState: Full replacement with Teal status text */
          <div 
            className="flex items-center gap-2 text-[14px] font-bold text-[#474555] py-1 select-none"
            id="info-completed-status"
          >
            <div className="w-5 h-5 rounded-full bg-[#006C4C]/10 flex items-center justify-center shrink-0">
              <HepaiIcon name="join" className="text-[14px]" />
            </div>
            <span>{isMemoirPreview ? '已打开时光画卷预览' : '已加到钉钉日历 · 到点提醒你'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(InfoCard);
