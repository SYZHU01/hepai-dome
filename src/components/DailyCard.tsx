/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { Calendar, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { CardData, isWelcomeDayOneCard } from '../types';
import SceneCard_JoinedState from './SceneCard_JoinedState';
import InfoCard from './InfoCard';
import WelcomeDayOneCard from './WelcomeDayOneCard';
import BrandLogo from './BrandLogo';
import HepaiIcon, { getDailyCardPrimaryIcon } from './HepaiIcon';

interface DailyCardProps {
  card: CardData;
  onAction: (cardId: string) => void;
  onDismiss: (cardId: string) => void;
  onReset: (cardId: string) => void;
  onShow: (cardId: string) => void;
  onReturnToDailyPush?: (cardId: string) => void;
  onboardingDays?: number;
}

function DailyCard({ card, onAction, onDismiss, onReset, onShow, onReturnToDailyPush, onboardingDays }: DailyCardProps) {
  const isQuietCompanion = Boolean(card.isQuietCompanion);
  const isWelcomeCard = isWelcomeDayOneCard(card);

  const getCardStyles = () => {
    switch (card.type) {
      case 'peer':
        return {
          bg: 'bg-[#F0EFFF]',
          border: 'border-2 border-white',
          badgeBg: 'bg-[#5640DA]',
          badgeText: 'text-white font-bold',
          highlightText: 'text-[#4022C4]',
          icon: <HepaiIcon name="peer-circle" className="text-[14px]" toneClassName="text-white" />,
          shadow: 'shadow-[0_12px_32px_rgba(86,64,218,0.15)]',
        };
      case 'scene':
        return {
          bg: 'bg-[#E3F8FF]',
          border: 'border-2 border-white',
          badgeBg: 'bg-[#0891B2]',
          badgeText: 'text-white font-bold',
          highlightText: 'text-[#0E7490]',
          icon: <Compass className="w-3.5 h-3.5 text-white" />,
          shadow: 'shadow-[0_12px_32px_rgba(8,145,178,0.12)]',
        };
      case 'info':
        return {
          bg: 'bg-[#FFF3E3]',
          border: 'border-2 border-white',
          badgeBg: 'bg-[#D97706]',
          badgeText: 'text-white font-bold',
          highlightText: 'text-[#B45309]',
          icon: <Calendar className="w-3.5 h-3.5 text-white" />,
          shadow: 'shadow-[0_12px_32px_rgba(217,119,6,0.12)]',
        };
    }
  };

  const styles = getCardStyles();

  const pendingCopy = (() => {
    if (isWelcomeCard) {
      return {
        title: '欢迎礼已送达',
        description: '点击拆开，了解和·拍如何陪伴你的入职前 90 天',
      };
    }
    switch (card.type) {
      case 'scene':
        return {
          title: '今天的轻松局已送达',
          description: '点击翻开，看看有没有合适的拼桌或活动',
        };
      case 'info':
        return {
          title: '有一条信息值得看看',
          description: '点击翻开，需要的话可以顺手加入日历',
        };
      default:
        return {
          title: '你的今日卡片已送达',
          description: '点击翻开，看看今天有什么新的连接',
        };
    }
  })();

  const formatContent = (text: string) => {
    const parts = text.split(/(#\w+|‘[^’]+’|\{\w+\})/g);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span
            key={index}
            className="mx-0.5 rounded-md bg-white/55 px-1.5 py-0.5 font-semibold italic text-[#4022C4]"
          >
            {part}
          </span>
        );
      }
      if (part.startsWith('‘') && part.endsWith('’')) {
        return (
          <strong key={index} className="rounded bg-white/20 px-1 py-0.5 font-bold text-gray-800 underline decoration-[#5640DA]/40 underline-offset-4">
            {part}
          </strong>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  if (card.status === 'pending') {
    return (
      <div className="w-full px-1 py-2">
        <button
          type="button"
          onClick={() => onShow(card.id)}
          className={`flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[24px] border p-6 text-center shadow-lg ${
            isWelcomeCard
              ? 'min-h-[230px] border-[#DAD3FF] bg-gradient-to-b from-[#F7F5FF] to-white'
              : 'min-h-[220px] border-gray-100 bg-white'
          }`}
        >
          <div
            className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border shadow-sm ${
              isWelcomeCard
                ? 'border-[#DAD3FF] bg-white'
                : 'border-indigo-100 bg-indigo-50'
            }`}
          >
            {isWelcomeCard ? (
              <BrandLogo className="h-10 w-10 rounded-[12px]" />
            ) : (
              <Sparkles className="h-7 w-7 text-indigo-500" />
            )}
          </div>
          <h3 className="mb-1 text-lg font-semibold tracking-tight text-gray-800">
            {pendingCopy.title}
          </h3>
          <p className={`mb-4 text-xs text-gray-400 ${isWelcomeCard ? 'whitespace-nowrap' : 'max-w-[220px]'}`}>
            {pendingCopy.description}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#C7BFFF] bg-[#E4DFFF] px-3.5 py-1.5 text-xs font-black text-[#5640DA]">
            立即拆封
          </span>
        </button>
      </div>
    );
  }

  if (card.status === 'shown') {
    if (isWelcomeCard) {
      return (
        <div className="w-full px-1 py-2">
          <WelcomeDayOneCard card={card} onAction={onAction} onDismiss={onDismiss} />
        </div>
      );
    }
    if (card.type === 'info') {
      return (
        <div className="w-full px-1 py-2">
          <InfoCard card={card} onAction={onAction} onboardingDays={onboardingDays} />
        </div>
      );
    }
    if (card.isFull) {
      const fullTitle = card.type === 'scene' ? '饭局已经满了' : '本场已满，明天还有新的局';
      const fullHint = card.type === 'scene' ? '这名额被其他同期同事抢先啦，明天还有新的局' : undefined;
      return (
        <div className="w-full px-1 py-2">
          <div className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-[26px] border border-[#E4E2E2] bg-[#FBF9F8] p-6 text-center shadow-xs">
            <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-full border border-[#E4E2E2] bg-[#F1EFE8]">
              <HepaiIcon name="session-full" className="text-[20px]" />
            </div>
            <h4 className="text-[15.5px] font-black tracking-tight text-[#474555]">
              {fullTitle}
            </h4>
            {fullHint ? (
              <p className="mt-2 max-w-[240px] text-[12px] font-semibold leading-relaxed text-[#9A96AD]">
                {fullHint}
              </p>
            ) : null}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full px-1 py-2">
        <div
          className={`flex w-full flex-col justify-between overflow-hidden rounded-[26px] p-6 ${styles.bg} ${styles.border} ${styles.shadow}`}
          id="daily-bento-card"
        >
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs ${styles.badgeBg} ${styles.badgeText}`}>
                {styles.icon}
                <span>{card.badge}</span>
              </div>
              {isQuietCompanion && onReturnToDailyPush && (
                <button
                  type="button"
                  onClick={() => onReturnToDailyPush(card.id)}
                  className="shrink-0 text-[11px] font-semibold text-[#8B86A8] transition hover:text-[#5640DA] active:opacity-70"
                >
                  返回今日推送
                </button>
              )}
            </div>
            <div className="pr-1 text-[16px] font-medium leading-relaxed tracking-wide text-[#1B1C1C]">
              {formatContent(card.content)}
            </div>
          </div>

          {!isQuietCompanion && (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onDismiss(card.id)}
                className="flex items-center justify-center gap-1.5 rounded-[16px] border border-white/80 bg-white/60 px-4 py-3 text-[#7A7A9D] shadow-xs transition hover:bg-white/85 active:scale-95"
                id="btn-dismiss"
              >
                <HepaiIcon name="decline" className="text-[14px]" />
                {card.secondaryBtnText}
              </button>
              <button
                type="button"
                onClick={() => onAction(card.id)}
                className="flex w-full items-center justify-center gap-1.5 rounded-[16px] bg-[#5640DA] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_20px_-4px_rgba(86,64,218,0.4)] transition hover:brightness-105 active:scale-95"
                id="btn-action"
              >
                <HepaiIcon
                  name={getDailyCardPrimaryIcon(card.type)}
                  className="text-[14px]"
                  toneClassName="text-white"
                />
                {card.primaryBtnText}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (card.status === 'acted') {
    if (isWelcomeCard) {
      return (
        <div className="w-full px-1 py-2">
          <WelcomeDayOneCard card={card} onAction={onAction} onDismiss={onDismiss} />
        </div>
      );
    }
    if (card.type === 'info') {
      return (
        <div className="w-full px-1 py-2">
          <InfoCard card={card} onAction={onAction} onboardingDays={onboardingDays} />
        </div>
      );
    }
    if (card.type === 'scene') {
      return (
        <div className="w-full px-1 py-2">
          <SceneCard_JoinedState card={card} onReset={onReset} />
        </div>
      );
    }

    return (
      <div className="w-full px-1 py-2">
        <div className="relative flex min-h-[224px] w-full flex-col items-center justify-center overflow-hidden rounded-[28px] border border-[#D5F5E3]/80 bg-gradient-to-br from-white via-[#F6FDF9] to-[#EDFAF2] p-6 text-center shadow-[0_16px_40px_-10px_rgba(16,185,129,0.06)]">
          <div className="relative mb-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-[0_4px_12px_rgba(16,185,129,0.2)]">
              <HepaiIcon name="join" className="text-[20px]" toneClassName="text-white" />
            </div>
          </div>
          <h4 className="mb-1.5 text-base font-black tracking-tight text-[#1F543A]">
            {card.type === 'peer' ? '打招呼的消息已发出' : '互动发起成功'}
          </h4>
          {card.type === 'peer' ? (
            <>
              <p className="mb-4.5 max-w-[240px] text-[11.5px] font-medium leading-relaxed text-[#4A725F]/85">
                我们已通过温馨提示为你发起连接，静候一段奇妙友谊的诞生。
              </p>
              <a
                href="https://im.dingtalk.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#5640DA]/15 bg-white px-6 py-2.5 text-[12.5px] font-extrabold text-[#5640DA] shadow-[0_4px_16px_rgba(86,64,218,0.08)] transition hover:border-[#5640DA]/30 hover:bg-[#FBF9F8] active:scale-[0.97]"
              >
                去钉钉看看 TA 的回复 →
              </a>
            </>
          ) : (
            <p className="max-w-[250px] px-4 text-xs font-semibold leading-relaxed text-[#2E5E46]">
              {card.actionToast || '已完成相应操作。'}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (card.status === 'dismissed') {
    return (
      <div className="w-full px-1 py-2">
        <div className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-[26px] border border-gray-200/60 bg-gray-50 p-6 text-center">
          <p className="mb-5 text-[13.5px] font-bold leading-relaxed text-[#787586]">
            今天就到这儿，明天会有新的一张
          </p>
          <button
            type="button"
            onClick={() => onReset(card.id)}
            className="flex items-center gap-1 rounded-full border border-gray-150/80 bg-white px-3.5 py-2 text-[11.5px] font-bold text-gray-400 shadow-xs transition hover:bg-slate-50 active:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" /> 找回刚才那张
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function areDailyCardPropsEqual(prev: DailyCardProps, next: DailyCardProps) {
  return (
    prev.card.id === next.card.id
    && prev.card.status === next.card.status
    && prev.card.isFull === next.card.isFull
    && prev.card.content === next.card.content
    && prev.onboardingDays === next.onboardingDays
    && prev.card.sceneInfo?.joinedCount === next.card.sceneInfo?.joinedCount
    && prev.card.sceneRejoinBlocked === next.card.sceneRejoinBlocked
  );
}

export default memo(DailyCard, areDailyCardPropsEqual);
