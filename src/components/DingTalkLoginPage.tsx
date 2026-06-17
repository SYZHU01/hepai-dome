import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Link2, ShieldCheck, Users } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { buildClientDemoResetUrl } from '../utils/entryUrl';

interface DingTalkLoginPageProps {
  onEmployeeLogin: () => void;
  onHrLogin: () => void;
}

function EntryCard({
  tone,
  subtitle,
  title,
  description,
  cta,
  onClick,
}: {
  tone: 'employee' | 'hr';
  subtitle: string;
  title: string;
  description: string;
  cta: string;
  onClick: () => void;
}) {
  const isEmployee = tone === 'employee';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex h-full min-h-[320px] w-full flex-col rounded-[28px] border p-8 text-left transition-all active:scale-[0.99] ${
        isEmployee
          ? 'border-[#DAD3FF] bg-white shadow-[0_20px_50px_rgba(86,64,218,0.12)] hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(86,64,218,0.16)]'
          : 'border-[#D9DEE7] bg-[#0F172A] text-white shadow-[0_20px_50px_rgba(15,23,42,0.28)] hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(15,23,42,0.34)]'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] ${
            isEmployee ? 'bg-[#F0EFFF]' : 'bg-white/10'
          }`}
        >
          {isEmployee ? (
            <BrandLogo className="h-11 w-11 rounded-[14px]" />
          ) : (
            <BrandLogo variant="admin" className="h-11 w-11 rounded-[14px]" />
          )}
        </div>
        <div className="min-w-0">
          <p
            className={`text-[11px] font-black uppercase tracking-[0.18em] ${
              isEmployee ? 'text-[#5640DA]' : 'text-[#93C5FD]'
            }`}
          >
            {subtitle}
          </p>
          <h3 className={`mt-1 text-[24px] font-black tracking-tight ${isEmployee ? 'text-[#1B1C1C]' : 'text-white'}`}>
            {title}
          </h3>
        </div>
      </div>

      <p className={`mt-6 flex-1 text-[14px] leading-relaxed font-semibold ${isEmployee ? 'text-[#787586]' : 'text-slate-400'}`}>
        {description}
      </p>

      <span
        className={`mt-8 inline-flex items-center gap-2 text-[14px] font-black ${
          isEmployee ? 'text-[#5640DA]' : 'text-white'
        }`}
      >
        {cta}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

export default function DingTalkLoginPage({
  onEmployeeLogin,
  onHrLogin,
}: DingTalkLoginPageProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showShareLinks, setShowShareLinks] = useState(false);
  const demoUrl = useMemo(() => buildClientDemoResetUrl(), []);

  const copyLink = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1800);
    } catch {
      window.prompt('复制演示链接', url);
    }
  };

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-gradient-to-b from-[#F3F6FB] via-[#F7F9FC] to-white px-6 py-10">
      <div className="w-full max-w-[920px]">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[14px] bg-[#0089FF] text-[15px] font-black text-white shadow-[0_10px_24px_rgba(0,137,255,0.25)]">
            钉
          </div>
          <h1 className="text-[32px] font-black tracking-tight text-[#171A1D]">和·拍 · 钉钉工作台</h1>
          <p className="mt-3 text-[15px] font-semibold text-[#86909C]">请选择入口，进入对应工作台</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <EntryCard
            tone="employee"
            subtitle="员工通道"
            title="和·拍互助社区"
            description="新员工互助社区 · 每日卡片、求助盒子、情绪轻签与 90 天时光画卷。"
            cta="进入 C 端"
            onClick={onEmployeeLogin}
          />
          <EntryCard
            tone="hr"
            subtitle="HR 通道"
            title="和·拍 HR 服务台"
            description="HR / HRD 管理看板 · 生态雷达、关怀调度与智能待办策略。"
            cta="进入 B 端"
            onClick={onHrLogin}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] font-semibold text-[#86909C]">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            员工 · 互助社区
          </span>
          <span className="text-[#C9CDD4]">|</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            HR · 服务台
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowShareLinks((open) => !open)}
          className="mx-auto mt-6 flex items-center gap-1.5 text-[11px] font-semibold text-[#C9CDD4] transition hover:text-[#86909C]"
        >
          <Link2 className="h-3.5 w-3.5" />
          {showShareLinks ? '收起分享链接' : '演示分享链接'}
        </button>

        {showShareLinks && (
          <div className="mt-4 rounded-[22px] border border-[#E5E6EB] bg-white/90 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
            <div className="flex flex-col gap-2 rounded-[16px] border border-[#EEF0F3] bg-[#F8F9FB] px-3 py-2.5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-black text-[#171A1D]">演示链接</p>
                <p className="mt-0.5 text-[10px] font-semibold text-[#86909C]">
                  钉钉电脑端入口选择页，点击「进入 C 端」开始演示
                </p>
                <a
                  href={demoUrl}
                  className="mt-1 block truncate text-[11px] font-semibold text-[#5640DA] hover:underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  {demoUrl}
                </a>
              </div>
              <button
                type="button"
                onClick={() => copyLink('demo', demoUrl)}
                className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-[#DAD3FF] bg-white px-3 py-1.5 text-[11px] font-black text-[#5640DA] transition hover:bg-[#F7F5FF]"
              >
                {copiedKey === 'demo' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'demo' ? '已复制' : '复制链接'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
