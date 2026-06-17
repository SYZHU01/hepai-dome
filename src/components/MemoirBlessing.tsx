import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageCircle, Lock, PenLine
} from 'lucide-react';
import type { ConnectedPeer } from '../types';
import HepaiIcon from './HepaiIcon';

interface BlessingItem {
  id: string;
  senderName: string;
  senderDepartment?: string;
  isAnonymous: boolean;
  content: string;
  time: string;
}

interface BlessingPeer {
  id: string;
  name: string;
  department: string;
  tags: string[];
  badges: string[];
  placeholder: string;
  chips: string[];
}

// In keeping with "No technology larping / clean humored copy", here is initial received blessings mock data
export const INITIAL_ME_BLESSINGS: BlessingItem[] = [
  {
    id: 'b-rec-1',
    senderName: '杨工',
    senderDepartment: '前端交付组',
    isAnonymous: false,
    content: '转正答辩加油呀！平时合作非常愉快，感觉你的数据漏斗分析超赞！',
    time: '3天前'
  },
  {
    id: 'b-rec-2',
    senderName: '一位同期',
    isAnonymous: true,
    content: '刚来拼桌第一周听到你也是喜欢摇滚，真有种找到树洞的气息！期待继续同频！',
    time: '5天前'
  },
  {
    id: 'b-rec-3',
    senderName: '林师姐',
    senderDepartment: 'HR 团队成长部',
    isAnonymous: false,
    content: '入职 90 天快乐！看着你一步一步融入团队、勇敢发布第一个求助并得到大家共鸣，真的超为你骄傲！',
    time: '1天前'
  },
  {
    id: 'b-rec-4',
    senderName: '一位同期',
    isAnonymous: true,
    content: '谢谢你上次夜静时分在“求助盒子”抢答，帮我排查出了大网关的映射参数。你简直是本届救星！',
    time: '2小时前'
  }
];

const buildPeerPlaceholder = (peer: ConnectedPeer) => {
  const firstTrait = peer.traits[0];
  if (!firstTrait) return `你和 ${peer.name} 打过招呼。写一句轻松的转正祝福就好。`;
  return `你和 ${peer.name} 因为 #${firstTrait} 有过一次连接。可以从这里写起，也可以祝 TA 以后顺顺利利。`;
};

const buildPeerChips = (peer: ConnectedPeer) => {
  const traits = peer.traits.join(' ');
  if (traits.includes('猫') || traits.includes('狗')) return ['祝猫狗都健康', '下次分享照片'];
  if (traits.includes('咖啡')) return ['咖啡搭子继续在线', '下次一起拼饭'];
  if (traits.includes('桌游') || traits.includes('游戏')) return ['下次再组局', '转正快乐，一路同行'];
  if (traits.includes('Livehouse') || traits.includes('麦霸')) return ['继续发光发热', '期待下次同频'];
  return ['转正快乐，一路同行', '期待未来多多指教'];
};

const buildDemoBlessingContent = (peer: BlessingPeer) => {
  if (peer.name === 'Kevin') {
    return '转正答辩加油！很高兴因为桌游和同频聊天认识你，期待以后继续一路同行。';
  }
  if (peer.name === '小许') {
    return '上次拼桌吃麻辣香锅聊得很投机，祝你转正顺利，下次再约。';
  }
  if (peer.name === '周琪') {
    return '饭局上见过一面，祝你在设计中心越走越亮，转正快乐。';
  }
  const trait = peer.tags[0]?.replace('#', '');
  if (trait) {
    return `因为 #${trait} 和你有了连接，祝你转正顺利，未来多多指教。`;
  }
  return '祝你转正顺利，接下来的路都顺顺利利。';
};

const mapConnectedPeerToBlessingPeer = (peer: ConnectedPeer): BlessingPeer => ({
  id: peer.id,
  name: peer.name,
  department: peer.department,
  tags: peer.traits.map((trait) => `#${trait}`),
  badges: [`D${peer.connectedAtDay} 打过招呼`, '已联系'],
  placeholder: buildPeerPlaceholder(peer),
  chips: buildPeerChips(peer),
});

const DINING_BLESSING_PEERS: BlessingPeer[] = [
  {
    id: 'dining-xu',
    name: '小许',
    department: '运营中心',
    tags: ['#川渝麻辣香锅', '#饭局认识'],
    badges: ['D4 拼过桌', '饭局认识'],
    placeholder: '你和小许在午餐拼桌时认识过。可以写一句轻松的转正祝福，或者提一提那次饭局。',
    chips: ['下次一起拼饭', '转正快乐，一路同行'],
  },
  {
    id: 'dining-zhou',
    name: '周琪',
    department: '设计中心',
    tags: ['#附近商圈餐厅', '#饭局认识'],
    badges: ['D28 拼过桌', '饭局认识'],
    placeholder: '你和周琪在饭局里有过一面之缘。写一句不过分热络、但真诚的祝福就好。',
    chips: ['转正顺利', '期待以后多多指教'],
  },
];

interface MemoirBlessingProps {
  onBack: () => void;
  toast: (msg: string) => void;
  onboardingDays: number;
  connectedPeers: ConnectedPeer[];
}

const BLESSINGS_READ_PREVIEW_DAY = 83;
const BLESSINGS_UNLOCK_DAY = 90;

export default function MemoirBlessing({ onBack, toast, onboardingDays, connectedPeers }: MemoirBlessingProps) {
  const isBlessingsUnlocked = onboardingDays >= BLESSINGS_UNLOCK_DAY;
  const canOpenReadTab = onboardingDays >= BLESSINGS_READ_PREVIEW_DAY;
  const isWaitingForBlessings = canOpenReadTab && !isBlessingsUnlocked;
  const [activeSubTab, setActiveSubTab] = useState<'read' | 'write'>(isBlessingsUnlocked ? 'read' : 'write');
  const receivedBlessings = isBlessingsUnlocked ? INITIAL_ME_BLESSINGS : [];
  const blessingPeers = useMemo(() => {
    const connectedPeerItems = connectedPeers.map(mapConnectedPeerToBlessingPeer);
    const connectedPeerNames = new Set(connectedPeerItems.map((peer) => peer.name));
    const diningPeerItems = DINING_BLESSING_PEERS.filter((peer) => !connectedPeerNames.has(peer.name));
    return [...connectedPeerItems, ...diningPeerItems];
  }, [connectedPeers]);

  const [selectedPeerId, setSelectedPeerId] = useState<string>(blessingPeers[0]?.id ?? '');
  const [writeContent, setWriteContent] = useState<string>('');
  const [writeIsAnonymous, setWriteIsAnonymous] = useState<boolean>(true);
  const [sealedBlessings, setSealedBlessings] = useState<Record<string, { content: string; isAnonymous: boolean }>>({});
  const [blessingJustSent, setBlessingJustSent] = useState<{
    peerName: string;
    peerDepartment: string;
    isAnonymous: boolean;
  } | null>(null);
  const demoFilledPeerRef = useRef<string | null>(null);
  const selectedPeer = blessingPeers.find((peer) => peer.id === selectedPeerId) ?? blessingPeers[0] ?? null;
  const selectedSealedBlessing = sealedBlessings[selectedPeerId];
  const isCurrentBlessingSealed = Boolean(selectedSealedBlessing && selectedSealedBlessing.content === writeContent.trim());

  useEffect(() => {
    if (blessingPeers.length === 0) {
      setSelectedPeerId('');
      setWriteContent('');
      return;
    }
    if (!blessingPeers.some((peer) => peer.id === selectedPeerId)) {
      const nextPeer = blessingPeers[0];
      setSelectedPeerId(nextPeer.id);
      setWriteContent(sealedBlessings[nextPeer.id]?.content ?? buildDemoBlessingContent(nextPeer));
      setWriteIsAnonymous(sealedBlessings[nextPeer.id]?.isAnonymous ?? true);
      demoFilledPeerRef.current = nextPeer.id;
    }
  }, [blessingPeers, sealedBlessings, selectedPeerId]);

  useEffect(() => {
    if (!selectedPeer || selectedSealedBlessing || demoFilledPeerRef.current === selectedPeer.id) return;
    setWriteContent(buildDemoBlessingContent(selectedPeer));
    demoFilledPeerRef.current = selectedPeer.id;
  }, [selectedPeer, selectedSealedBlessing]);

  const selectPeer = (peerId: string) => {
    const peer = blessingPeers.find((item) => item.id === peerId);
    setSelectedPeerId(peerId);
    const nextSealed = sealedBlessings[peerId];
    setWriteContent(nextSealed?.content ?? (peer ? buildDemoBlessingContent(peer) : ''));
    setWriteIsAnonymous(nextSealed?.isAnonymous ?? true);
    demoFilledPeerRef.current = peerId;
  };

  const handleSendBlessing = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = writeContent.trim();

    if (!trimmedContent && selectedSealedBlessing) {
      setSealedBlessings((current) => {
        const next = { ...current };
        delete next[selectedPeerId];
        return next;
      });
      toast('祝福已悄悄撤回。');
      return;
    }

    if (!trimmedContent) {
      toast('先写一句想送给 TA 的话吧');
      return;
    }

    setSealedBlessings((current) => ({
      ...current,
      [selectedPeerId]: {
        content: trimmedContent,
        isAnonymous: writeIsAnonymous
      }
    }));
    setBlessingJustSent({
      peerName: selectedPeer?.name ?? '同期',
      peerDepartment: selectedPeer?.department ?? '',
      isAnonymous: writeIsAnonymous,
    });
  };

  return (
    <div className="w-full text-left font-sans select-none" id="memoir-blessings-wrapper">
      
      {/* 1. Header Toolbar */}
      <div className="flex items-center justify-between pb-4.5 mb-4 border-b border-stone-200/80">
        <button 
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-black text-[#474555] hover:text-stone-900 transition-all cursor-pointer bg-white px-3 py-2 rounded-xl border border-stone-200/60 shadow-xxs active:scale-97"
          id="btn-blessing-back-to-overview"
        >
          <HepaiIcon name="back" className="text-[14px]" />
          <span>返回时光总览</span>
        </button>

      </div>

      {/* Main Mode Toggle Buttons: Look vs Write — D90+ 直接看祝福，不再展示切换栏 */}
      {!isBlessingsUnlocked && (
      <div className="grid grid-cols-2 p-1.5 bg-stone-100/75 rounded-2xl mb-5 border border-stone-200/20">
        <button
          type="button"
          onClick={() => {
            setBlessingJustSent(null);
            if (canOpenReadTab) setActiveSubTab('read');
          }}
          disabled={!canOpenReadTab}
          className={`py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'read'
              ? 'bg-white text-[#5640DA] shadow-xs'
              : canOpenReadTab
                ? 'text-stone-500 hover:text-stone-900'
                : 'text-stone-350 cursor-not-allowed'
          }`}
          id="btn-subtab-read-blessings"
        >
          <MessageCircle className="w-4 h-4" />
          <span>同期对你说</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setBlessingJustSent(null);
            setActiveSubTab('write');
          }}
          className={`py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'write'
              ? 'bg-white text-amber-700 shadow-xs'
              : 'text-stone-500 hover:text-stone-900'
          }`}
          id="btn-subtab-write-blessing"
        >
          <HepaiIcon name="add" className="text-[12px] leading-none" toneClassName="text-current" />
          <span>给同期留句话</span>
        </button>
      </div>
      )}

      <AnimatePresence mode="wait">
        
        {/* ================= VIEW A: 【看祝福页 (Memoir_ReadBlessing)】 ================= */}
        {(isBlessingsUnlocked || activeSubTab === 'read') && (
          <motion.div
            key="blessings-read-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {!isBlessingsUnlocked && (
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-sm font-black text-stone-850">同期对你说</h3>
            </div>
            )}

            {/* List Renderer */}
            {receivedBlessings.length === 0 ? (
              /* 空状态 (Empty State) with custom graphics style */
              <div 
                className="bg-[#FCFAF8] rounded-[24px] border border-dashed border-[#ECE6DB] py-14 px-6 text-center text-stone-400 space-y-3 mt-2 flex flex-col items-center justify-center"
                id="blessings-read-empty"
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-inner ${
                  isWaitingForBlessings
                    ? 'bg-[#F3F0FF] text-[#5640DA]/70'
                    : 'bg-stone-100 text-stone-400'
                }`}>
                  {isWaitingForBlessings ? (
                    <MessageCircle className="w-6 h-6" />
                  ) : (
                    <Lock className="w-6 h-6" />
                  )}
                </div>
                <div className="max-w-[280px] space-y-1.5">
                  <p className="text-[12px] font-black text-stone-500 leading-snug">
                    {isWaitingForBlessings
                      ? '请耐心等待同期好友的祝福～'
                      : '已有 3 位同期给你留了言，将在第 90 天解锁。'}
                  </p>
                  {isWaitingForBlessings && (
                    <p className="text-[11px] font-bold text-stone-400 leading-relaxed">
                      已有同期为你留了话，入职第 90 天会在这里一起拆开。
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* Received blessings list with high text typography comfort */
              <div className="space-y-3" id="blessings-received-list">
                {receivedBlessings.map((item) => {
                  return (
                    <div 
                      key={item.id}
                      className={`rounded-[22px] border p-4.5 transition-all text-left relative overflow-hidden shadow-xxs ${
                        item.isAnonymous 
                          ? 'bg-[#FCFAF7] border-[#ECE5D8]' 
                          : 'bg-white border-stone-200/80 hover:border-[#DDD9FF]'
                      }`}
                    >
                      {/* Sender row info */}
                      <div className="flex items-center justify-between pb-3.5 border-b border-dashed border-stone-100 mb-3 select-none">
                        <div className="flex items-center gap-2.5">
                          {/* Avatar block */}
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                            item.isAnonymous 
                              ? 'bg-stone-100 text-stone-400 border border-stone-200' 
                              : 'bg-gradient-to-tr from-indigo-50/50 to-amber-50/50 text-[#5640DA] border border-indigo-100/50'
                          }`}>
                            {item.isAnonymous ? '👤' : '👨‍💻'}
                          </div>

                          <div className="text-left font-sans">
                            <span className="text-[12px] font-black text-stone-800 block">
                              {item.isAnonymous ? '一位同期' : item.senderName}
                            </span>
                            
                            {!item.isAnonymous && item.senderDepartment && (
                              <span className="text-[9.5px] text-stone-400 font-extrabold block">
                                {item.senderDepartment}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Timestamp tag */}
                        <span className="text-[9.5px] text-stone-400 font-mono font-bold bg-stone-50 py-0.5 px-2 rounded">
                          {item.time}
                        </span>
                      </div>

                      {/* Written blessing content: ≤100 chars, complete readable block */}
                      <div className="text-[12px] text-stone-700 leading-relaxed font-semibold pl-2 border-l border-[#EDE5D8]/80 whitespace-pre-wrap select-text">
                        “ {item.content} ”
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* ================= VIEW B-1: 【祝福已送出】 ================= */}
        {!isBlessingsUnlocked && activeSubTab === 'write' && blessingJustSent && (
          <div
            key="blessings-sent-view"
            className="flex min-h-[480px] flex-col items-center px-6 pt-16 text-center"
            id="blessings-sent-success"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#F2D6A6] bg-[#FFF8ED] text-[#B45309]">
              <HepaiIcon name="blessing-wall" className="text-[28px]" toneClassName="text-[#B45309]" />
            </div>
            <h3 className="text-[18px] font-black tracking-tight text-[#1B1C1C]">
              祝福已送出
            </h3>
            <p className="mt-3 max-w-[300px] text-[14px] font-semibold leading-relaxed text-[#787586]">
              已封缄保存，入职第 90 天会送到
              <span className="font-black text-[#B45309]"> {blessingJustSent.peerName} </span>
              的画卷里。
            </p>
            <p className="mt-2 text-[12px] font-bold text-stone-400">
              {blessingJustSent.isAnonymous ? '以匿名落款送出' : '以实名落款送出'}
              {blessingJustSent.peerDepartment ? ` · ${blessingJustSent.peerDepartment}` : ''}
            </p>
            <div className="mt-8 flex w-full max-w-[280px] flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setBlessingJustSent(null)}
                className="inline-flex w-full items-center justify-center rounded-[16px] bg-[#5640DA] px-6 py-3 text-[13.5px] font-black text-white shadow-[0_8px_20px_rgba(86,64,218,0.22)] transition hover:brightness-105 active:scale-[0.98]"
                id="btn-blessing-sent-write-more"
              >
                再写一条
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex w-full items-center justify-center rounded-[16px] border border-stone-200 bg-white px-6 py-3 text-[13px] font-black text-[#787586] transition hover:border-stone-300 hover:text-[#474555] active:scale-[0.98]"
                id="btn-blessing-sent-back-overview"
              >
                返回时光总览
              </button>
            </div>
          </div>
        )}

        {/* ================= VIEW B: 【写祝福页 (Memoir_WriteBlessing)】 ================= */}
        {!isBlessingsUnlocked && activeSubTab === 'write' && !blessingJustSent && (
          <motion.div
            key="blessings-write-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="flex items-start gap-2.5 mb-2">
              <div>
                <h3 className="text-sm font-black text-stone-850">给同期留句话</h3>
                <p className="text-[10.5px] text-stone-400 font-medium">
                  写下后会先封好，第 90 天送到 TA 的画卷里。
                </p>
              </div>
            </div>

            {!selectedPeer ? (
              <div className="rounded-[24px] border border-dashed border-[#E5DDFB] bg-[#FBF9F8] px-5 py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#5640DA] shadow-xxs">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <p className="text-[12px] font-black text-[#474555]">
                  先在首页和一位同期打个招呼。
                </p>
                <p className="mt-1 text-[10.5px] font-bold text-stone-400">
                  联系过的人，才会出现在这里。
                </p>
              </div>
            ) : (
              <>
            {/* Simulated Interactive peer targeted selection to make form realistic */}
            <div className="bg-[#FCFAF7] rounded-[20px] border border-[#ECE5D8] p-3.5 space-y-2">
              <label className="text-[11px] font-black text-[#5C5C7A] block select-none">
                选择一位同期：
              </label>
              <div className="grid grid-cols-2 gap-2">
                {blessingPeers.map(peer => (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => selectPeer(peer.id)}
                    className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                      selectedPeerId === peer.id
                        ? 'bg-amber-50 border-amber-200 text-[#1B1C1C] shadow-xxs scale-101'
                        : 'bg-white border-stone-200 text-stone-550 hover:bg-stone-50'
                    }`}
                  >
                    <span className="block text-[11px] font-black">{peer.name}</span>
                    <span className="block text-[9.5px] font-bold text-stone-400 mt-0.5">{peer.department}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {peer.badges.map((badge) => (
                        <span key={badge} className="rounded-full bg-white/80 border border-stone-200 px-1.5 py-0.5 text-[8.5px] font-black text-[#5640DA]">
                          {badge}
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendBlessing} className="space-y-4" id="form-write-blessing">
              {/* Core Text Area Component: Limited strictly to 100 characters */}
              <div className="bg-white rounded-[22px] border border-stone-200 p-4.5 space-y-2.5 shadow-xxs relative">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-black text-stone-700">留言内容</span>
                  <span className={`text-[10px] font-mono font-bold ${writeContent.length > 95 ? 'text-rose-500 animate-pulse font-black' : 'text-stone-400'}`}>
                    {writeContent.length}/100
                  </span>
                </div>

                {selectedPeer.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPeer.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-[#F5F2FF] px-2 py-1 text-[9.5px] font-black text-[#5640DA]">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <textarea
                  value={writeContent}
                  onChange={(e) => {
                    if (e.target.value.length <= 100) {
                      setWriteContent(e.target.value);
                    }
                  }}
                  placeholder={selectedPeer.placeholder}
                  rows={4}
                  maxLength={100}
                  className="w-full bg-[#FCFAF7]/40 focus:bg-white rounded-xl p-3 text-[12px] text-stone-850 placeholder:text-stone-400 border border-stone-200 focus:border-[#5640DA] focus:outline-none leading-relaxed transition-all font-semibold"
                  id="textarea-blessing-content"
                />

                <div className="flex flex-wrap gap-2">
                  {selectedPeer.chips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setWriteContent((current) => {
                        const next = current.trim() ? `${current.trim()}，${chip}` : chip;
                        return next.slice(0, 100);
                      })}
                      className="rounded-full border border-[#E5DDFB] bg-white px-2.5 py-1.5 text-[10px] font-black text-[#5640DA] active:scale-95 transition-transform"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {selectedSealedBlessing && (
                  <div className="rounded-xl bg-stone-50 border border-stone-150 px-3 py-2 text-[10.5px] text-stone-400 font-bold leading-relaxed">
                    已写下：{selectedSealedBlessing.content}
                  </div>
                )}
              </div>

              {/* Signature Selector: Component 3 requirements: Anonymous default */}
              <div className="bg-white rounded-[22px] border border-stone-200 p-4 space-y-3 shadow-xxs select-none">
                <span className="text-[11.5px] font-black text-stone-700 block">
                  落款身份署名选择
                </span>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWriteIsAnonymous(true)}
                    className={`py-2 px-3 rounded-lg border text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      writeIsAnonymous
                        ? 'bg-amber-50/50 border-amber-300 text-amber-700 shadow-xxs scale-101'
                        : 'bg-stone-50 border-stone-150 text-stone-400 hover:bg-white'
                    }`}
                    id="btn-blessing-anonymous"
                  >
                    <span>匿名发送</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWriteIsAnonymous(false)}
                    className={`py-2 px-3 rounded-lg border text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      !writeIsAnonymous
                        ? 'bg-indigo-50/50 border-indigo-200 text-[#5640DA] shadow-xxs scale-101'
                        : 'bg-stone-50 border-stone-150 text-stone-400 hover:bg-white'
                    }`}
                    id="btn-blessing-real"
                  >
                    <span>实名发送</span>
                  </button>
                </div>

              </div>

              {/* Submit Main Button with Loading State and toast feedback */}
              <button
                type="submit"
                disabled={!writeContent.trim() && !selectedSealedBlessing}
                className={`w-full py-3.5 rounded-xl font-black text-xs text-white active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer ${
                  isCurrentBlessingSealed
                    ? 'bg-stone-100 text-stone-500 border border-stone-200 shadow-none'
                    : (writeContent.trim() || selectedSealedBlessing)
                      ? 'bg-[#5640DA] hover:brightness-105'
                      : 'bg-stone-300 opacity-60 cursor-not-allowed'
                }`}
                id="btn-send-blessing-submit"
              >
                {isCurrentBlessingSealed ? (
                  <>
                    <PenLine className="w-4 h-4" />
                    <span>已封缄 · 待 D90 送达</span>
                  </>
                ) : (
                  <span>{selectedSealedBlessing && !writeContent.trim() ? '保存撤回' : '送出祝福语'}</span>
                )}
              </button>
            </form>
              </>
            )}
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
