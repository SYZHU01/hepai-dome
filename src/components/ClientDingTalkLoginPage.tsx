import React, { useState } from 'react';
import { QrCode, Smartphone, RefreshCw } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface ClientDingTalkLoginPageProps {
  onLoginSuccess: () => void;
  toast: (msg: string) => void;
  embedded?: boolean;
}

export default function ClientDingTalkLoginPage({
  onLoginSuccess,
  toast,
  embedded = false,
}: ClientDingTalkLoginPageProps) {
  const [isScanning, setIsScanning] = useState(false);

  const simulateQrScan = () => {
    setIsScanning(true);
    toast('请使用钉钉 App 扫描，完成员工身份验证');

    window.setTimeout(() => {
      setIsScanning(false);
      toast('钉钉免登成功，正在进入和·拍互助社区…');
      onLoginSuccess();
    }, 2200);
  };

  return (
    <div
      className={`flex w-full flex-col items-center justify-center bg-[#F3F6FB] px-6 ${
        embedded ? 'h-full min-h-0 overflow-y-auto py-10' : 'min-h-screen py-16'
      }`}
    >
      <div className="w-full max-w-[420px] rounded-[28px] border border-[#E3E6F0] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#F0EFFF]">
          <BrandLogo className="h-11 w-11 rounded-[14px]" />
        </div>

        <h2 className="text-[20px] font-black text-slate-900">和·拍互助社区</h2>
        <p className="mt-2 text-[12px] font-semibold leading-relaxed text-slate-500">
          钉钉工作台插件 · 员工端免登入口
        </p>

        <div className="relative mx-auto mt-8 flex h-44 w-44 items-center justify-center rounded-[24px] border-2 border-dashed border-[#DDD9FF] bg-[#FAF5FF]">
          {isScanning ? (
            <RefreshCw className="h-10 w-10 animate-spin text-[#5640DA]" />
          ) : (
            <QrCode className="h-16 w-16 text-[#5640DA]/70" />
          )}
        </div>

        <p className="mt-5 text-[11px] font-bold text-slate-400">
          使用钉钉扫描二维码，验证员工身份后进入
        </p>

        <button
          type="button"
          onClick={simulateQrScan}
          disabled={isScanning}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#5640DA] px-4 py-3 text-[13px] font-black text-white transition hover:brightness-105 disabled:opacity-70"
        >
          <Smartphone className="h-4 w-4" />
          {isScanning ? '正在验证…' : '模拟钉钉扫码登录'}
        </button>
      </div>
    </div>
  );
}
