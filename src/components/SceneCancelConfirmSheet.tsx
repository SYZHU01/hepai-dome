/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import HepaiIcon from './HepaiIcon';

interface SceneCancelConfirmSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function SceneCancelConfirmSheet({
  isOpen,
  onClose,
  onConfirm,
}: SceneCancelConfirmSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop blur & dark mask */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />

          {/* Bottom Sheet Box */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 420 }}
            className="relative bg-white rounded-t-[28px] shadow-2xl px-6 pt-5 pb-7 flex flex-col gap-4 select-none z-10 w-full"
            style={{ maxHeight: '42%' }}
          >
            {/* Grab handle bar for bottom sheets */}
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto -mt-1.5 mb-1 shrink-0 pointer-events-none" />

            {/* Neutral confirmation visual center */}
            <div className="flex flex-col items-center text-center mt-2 gap-3 shrink-0">
              <div className="w-12 h-12 rounded-full bg-[#F7F7FB] flex items-center justify-center border border-[#E8E6F2]">
                <HepaiIcon name="confirm-decline" className="text-[24px]" />
              </div>
              <div className="space-y-1">
                <h3 className="text-[17px] font-black text-[#1F2937] tracking-tight">
                  确定不去了？
                </h3>
                <p className="text-[13px] font-bold text-[#787586] max-w-[280px]">
                  名额会让给其他同期同事。
                </p>
              </div>
            </div>

            {/* Actions button group */}
            <div className="flex items-center gap-3.5 shrink-0 mt-3">
              {/* Point 1: Keep card joined state / cancel close sheet */}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3.5 px-5 rounded-[14px] text-[13.5px] font-black text-[#474555] bg-[#F3F4F6] hover:bg-[#E5E7EB] active:scale-98 transition-all cursor-pointer text-center select-none"
              >
                再想想
              </button>

              {/* Point 2: Confirm Cancel exit */}
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 py-3.5 px-5 rounded-[14px] text-[13.5px] font-black text-[#6F5EF6] bg-[#F6F4FF] border border-[#DED8FF] hover:bg-[#EEEAFE] active:scale-98 transition-all cursor-pointer text-center select-none"
              >
                确定退出
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
