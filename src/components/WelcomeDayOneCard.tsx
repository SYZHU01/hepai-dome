import React, { memo } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { CardData } from '../types';
import BrandLogo from './BrandLogo';

interface WelcomeDayOneCardProps {
  card: CardData;
  onAction: (cardId: string) => void;
  onDismiss: (cardId: string) => void;
}

const DEFAULT_WELCOME = {
  title: '欢迎加入！和·拍互助社区已准备就绪',
  body: '未来 90 天，系统每日会更新一张专属卡片，带您解锁一位同期同事或一场线下交流局，协助您平稳度过入职期。',
  privacyTitle: '个人隐私保护：',
  privacyBody:
    '您的互动明细与情绪状态全程仅对自己可见。和·拍坚持克制陪伴原则，绝不干涉个人决策，只为您提供安全、无压力的连接机会。',
};

function WelcomeDayOneCard({ card, onAction, onDismiss }: WelcomeDayOneCardProps) {
  const copy = {
    title: card.welcomeCard?.title ?? DEFAULT_WELCOME.title,
    body: card.welcomeCard?.body ?? DEFAULT_WELCOME.body,
    privacyTitle: card.welcomeCard?.privacyTitle ?? DEFAULT_WELCOME.privacyTitle,
    privacyBody: card.welcomeCard?.privacyBody ?? DEFAULT_WELCOME.privacyBody,
  };
  const isCompleted = card.status === 'acted';

  if (isCompleted) {
    return (
      <div className="relative flex min-h-[220px] w-full flex-col items-center justify-center overflow-hidden rounded-[24px] border border-[#DAD3FF] bg-gradient-to-b from-[#F7F5FF] via-white to-[#FCFBFF] px-6 py-10 text-center shadow-[0_16px_40px_rgba(86,64,218,0.1)]">
        <div className="relative flex flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E4DFFF] text-[#5640DA] shadow-[0_8px_20px_rgba(86,64,218,0.12)]">
            <CheckCircle2 className="h-7 w-7" strokeWidth={2.2} />
          </div>
          <h4 className="text-[17px] font-black tracking-tight text-[#1B1C1C] sm:text-[18px]">
            今日卡片已阅，明天见！
          </h4>
          <p className="mt-2 max-w-[260px] text-[12px] font-semibold leading-relaxed text-[#6E688E] sm:text-[13px]">
            明天会为你送达第一张连接卡片
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] border border-[#DAD3FF] bg-gradient-to-b from-[#F7F5FF] via-white to-[#FCFBFF] p-5 shadow-[0_16px_40px_rgba(86,64,218,0.12)] sm:p-6">
      <div className="relative">
        <div className="mb-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DAD3FF] bg-white/80 px-3 py-1 text-[11px] font-black text-[#5640DA]">
            <BrandLogo className="h-4 w-4 rounded-[5px]" />
            <span>入职欢迎</span>
          </div>
        </div>

        <h3 className="text-left text-[17px] font-black leading-snug tracking-tight text-[#1B1C1C] sm:text-[18px]">
          {copy.title}
        </h3>

        <p className="mt-3 text-left text-[13px] font-medium leading-[1.75] text-[#474555] sm:text-[14px]">
          {copy.body}
        </p>

        <div className="mt-4 rounded-[18px] border border-[#E7E2FF] bg-white/75 p-3.5 sm:p-4">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#EEF0FF] text-[#5640DA]">
              <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 text-left">
              <p className="text-[12px] font-black text-[#5640DA] sm:text-[13px]">{copy.privacyTitle}</p>
              <p className="mt-1.5 text-[12px] font-medium leading-[1.7] text-[#6E688E] sm:text-[13px]">
                {copy.privacyBody}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_0.9fr] gap-2.5">
          <button
            type="button"
            onClick={() => onDismiss(card.id)}
            className="rounded-[14px] border border-[#DCD7FF] bg-white/90 px-3 py-3 text-[13px] font-black text-[#5640DA] transition hover:bg-[#F8F6FF] active:scale-[0.98]"
          >
            {card.secondaryBtnText}
          </button>
          <button
            type="button"
            onClick={() => onAction(card.id)}
            className="rounded-[14px] bg-[#5640DA] px-3 py-3 text-[13px] font-black text-white shadow-[0_10px_22px_rgba(86,64,218,0.22)] transition hover:brightness-105 active:scale-[0.98]"
          >
            {card.primaryBtnText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(WelcomeDayOneCard);
