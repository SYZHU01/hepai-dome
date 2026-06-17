import React from 'react';
import { Mail, Settings } from 'lucide-react';

interface MailAssistantPageProps {
  onEnter?: () => void;
  onSettings?: () => void;
}

export default function MailAssistantPage({
  onEnter,
  onSettings,
}: MailAssistantPageProps) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-[#F3F6FB] text-slate-900">
      <div className="shrink-0 px-6 pt-3">
        <div className="flex h-[74px] items-center justify-between border-b border-[#DCE2EC]">
          <div className="flex items-center gap-3">
            <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[16px] bg-[#FFE1D9]">
              <Mail className="h-7 w-7 text-[#F16F3B]" strokeWidth={2.6} />
            </div>
            <h2 className="text-[22px] font-black tracking-tight">邮箱助手</h2>
          </div>
          <button
            type="button"
            onClick={onSettings}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-white/70 hover:text-slate-700"
            aria-label="邮箱助手设置"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1" />

      <div className="shrink-0 border-t border-[#DCE2EC] bg-white/70 px-6 py-7 text-center">
        <button
          type="button"
          onClick={onEnter}
          className="rounded-[14px] px-8 py-2.5 text-[18px] font-black text-slate-900 transition hover:bg-slate-100 active:scale-[0.98]"
        >
          进入邮箱
        </button>
      </div>
    </div>
  );
}
