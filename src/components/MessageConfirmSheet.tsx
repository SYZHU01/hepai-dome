/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';
import HepaiIcon from './HepaiIcon';

interface MessageConfirmSheetProps {
  isOpen: boolean;
  onClose: () => void;
  recipientName: string;
  recipientDept: string;
  recipientAvatar: string;
  prefilledText: string;
  onSend: (finalMessage: string) => void;
}

export default function MessageConfirmSheet({
  isOpen,
  onClose,
  recipientName,
  recipientDept,
  recipientAvatar,
  prefilledText,
  onSend,
}: MessageConfirmSheetProps) {
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync prefilled text when opening
  useEffect(() => {
    if (isOpen) {
      setMessage(prefilledText);
      setIsEditing(false);
      setIsLoading(false);
    }
  }, [isOpen, prefilledText]);

  // Focus textarea when entering edit mode
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      // Move cursor to end of text
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  const handleSendClick = () => {
    if (isLoading) return;
    setIsLoading(true);
    onSend(message);
    setIsLoading(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          {/* Transparent-black backdrop mask */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50"
          />

          {/* Bottom Sheet Box */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 34, stiffness: 480 }}
            className="relative z-10 flex w-full flex-col gap-3.5 overflow-y-auto rounded-t-[28px] bg-white px-6 pt-5 shadow-2xl select-none"
            style={{
              maxHeight: 'min(72%, 640px)',
              paddingBottom: 'calc(20px + env(safe-area-inset-bottom))',
            }}
          >
            {/* Grab handle bar for bottom sheets (Standard UI aesthetics) */}
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto -mt-1.5 mb-1.5 shrink-0 pointer-events-none" />

            {/* 1. TOP: 克制版对方信息 (Clutter-free recipient info) */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Blue text-based avatar with Chinese character, matching Figure 1 */}
              <div className="w-12 h-12 rounded-full bg-[#E5EEFF] flex items-center justify-center text-[17px] font-black text-[#1E62F9] border border-blue-100/30 shadow-xxs shrink-0 select-none">
                {recipientName ? recipientName.replace(/[^\u4e00-\u9fa5]/g, '').slice(-1) || recipientName.slice(-1) : '张'}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-[16px] font-extrabold text-[#1B1C1C] leading-none">
                    {recipientName}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-[6px] text-[10px] bg-[#EFEBFF] text-[#5640DA] font-black tracking-wide leading-none select-none">
                    同期
                  </span>
                </div>
                <p className="text-[12px] text-[#787586] font-bold mt-1.5 leading-none">
                  {recipientDept}
                </p>
              </div>
            </div>

            {/* Prompt label matching Figure 1 */}
            <div className="text-left py-0.5 select-none shrink-0">
              <span className="text-[12.5px] font-bold text-[#474555] tracking-wide">
                将以你的身份，给 TA 发送这句话：
              </span>
            </div>

            {/* 2. MIDDLE: 预填消息框 (的核心) (Prefilled message box - core) */}
            <div className="bg-[#FBF9F8] rounded-[16px] p-4.5 border border-[#E4E2E2] flex flex-col min-h-[88px] relative select-text">
              {isEditing ? (
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-transparent resize-none border-0 text-[12.5px] font-bold text-[#4C476E] leading-relaxed focus:outline-hidden focus:ring-0 p-0 text-left"
                  rows={3}
                  maxLength={150}
                  placeholder="说点什么吧..."
                />
              ) : (
                <p className="text-[12.5px] font-bold text-[#4C476E] leading-relaxed text-left">
                  {message || '（空消息）'}
                </p>
              )}

              {/* Edit button ("✎ 改一下") */}
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="absolute bottom-3 right-3.5 text-[11px] font-extrabold text-[#5640DA] hover:text-[#4022C4] flex items-center gap-0.5 select-none transition-colors cursor-pointer p-1"
                >
                  <span className="mr-0.5">✎</span>改一下
                </button>
              )}
            </div>

            {/* 3. TIP: 大白话说明 (Left-aligned with speech bubble icon matching Figure 1) */}
            <div className="flex items-center gap-1.5 text-left shrink-0 py-0.5 px-0.5">
              <HepaiIcon name="greet" className="text-[14px] shrink-0" toneClassName="text-[#A39EB8]" />
              <p className="text-[11.5px] text-[#787586] font-bold select-none tracking-wide">
                发送后将在钉钉里和 TA 继续聊
              </p>
            </div>

            {/* 4. BOTTOM: 双操作按钮 (Double buttons matching Figure 1 corners and design) */}
            <div className="flex items-center gap-3.5 shrink-0 pt-0.5">
              {/* Secondary Cancel button: White background with light border */}
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 py-3 px-5 rounded-[12px] text-[13.5px] font-black text-[#1B1C1C] bg-white border border-[#DEDCE4] hover:bg-slate-50 text-center select-none shadow-xxs transition-all cursor-pointer disabled:opacity-50"
              >
                取消
              </button>

              {/* Primary Send button: Purple solid background with Send/plane icon */}
              <button
                type="button"
                onClick={handleSendClick}
                disabled={isLoading}
                className="flex-1 py-3 px-5 rounded-[12px] text-[13.5px] font-black text-white bg-[#5640DA] hover:bg-[#705CF4] text-center select-none transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-[#5640DA]/10 active:scale-98 disabled:opacity-85"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>发送中</span>
                  </>
                ) : (
                  <>
                    <HepaiIcon name="greet" className="text-[14px] shrink-0" toneClassName="text-white" />
                    <span>发送</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
