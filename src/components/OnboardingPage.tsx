import React from 'react';
import { motion } from 'motion/react';
import BrandLogo from './BrandLogo';

interface OnboardingPageProps {
  onComplete: () => void;
  onSkip: () => void;
}

export default function OnboardingPage({ onComplete }: OnboardingPageProps) {
  return (
    <div className="flex min-h-0 flex-1 w-full items-center justify-center bg-[#FBF9F8] px-8 py-10 select-none">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.36, ease: 'easeOut' }}
        className="flex w-full max-w-[520px] flex-col items-center text-center"
      >
        <BrandLogo className="h-24 w-24 rounded-[28px] shadow-[0_14px_30px_rgba(86,64,218,0.22)]" />

        <h1 className="mt-8 text-[30px] font-black tracking-tight text-slate-900">
          这里是和·拍互助社区
        </h1>

        <p className="mt-3 text-[15px] font-bold tracking-wide text-[#787586]">
          跨越陌生，同期相望
        </p>

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={onComplete}
          className="mt-10 inline-flex min-w-[180px] items-center justify-center rounded-[18px] bg-[#5640DA] px-8 py-3.5 text-[15px] font-black text-white shadow-[0_10px_26px_rgba(86,64,218,0.25)] transition-all hover:brightness-105"
        >
          开始
        </motion.button>
      </motion.div>
    </div>
  );
}
