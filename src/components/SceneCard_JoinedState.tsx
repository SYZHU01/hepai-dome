/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Clock, Compass, MapPin, MessageSquare, Navigation, Route } from 'lucide-react';
import HepaiIcon from './HepaiIcon';
import { CardData } from '../types';
import { findDiningLocationBySceneLocation } from '../data/diningLocations';
import { apiClient } from '../api/client';

interface SceneCard_JoinedStateProps {
  card: CardData;
  onReset?: (cardId: string) => void;
}

export default function SceneCard_JoinedState({ card, onReset }: SceneCard_JoinedStateProps) {
  const [showVirtualMap, setShowVirtualMap] = useState(false);
  const fallbackDiningLocation = findDiningLocationBySceneLocation(card.sceneInfo?.location);
  const [diningLocation, setDiningLocation] = useState(fallbackDiningLocation);
  const locationText = card.sceneInfo?.location?.replace('-', ' ') || '3 号餐厅 老上海生煎房';
  const [area = '3 号餐厅', venue = '老上海生煎房'] = card.sceneInfo?.location?.split('-') || [];
  const areaLabel = /餐厅|食堂|商圈|园区|楼|座/.test(area) ? area : `${area}餐厅`;

  useEffect(() => {
    let isMounted = true;
    const sceneLocation = card.sceneInfo?.location;
    const nextFallback = findDiningLocationBySceneLocation(sceneLocation);
    setDiningLocation(nextFallback);

    if (!sceneLocation) return undefined;

    apiClient.lookupDiningLocation(sceneLocation)
      .then((location) => {
        if (isMounted) setDiningLocation(location);
      })
      .catch(() => {
        if (isMounted) setDiningLocation(nextFallback);
      });

    return () => {
      isMounted = false;
    };
  }, [card.sceneInfo?.location]);

  const handleRescind = () => {
    if (onReset) {
      onReset(card.id);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Main SceneCard_JoinedState Container (Opacity 0.72 as requested for completed state) */}
      <div 
        className="w-full bg-white border border-[#E4E2E2] rounded-[24px] p-5 flex flex-col opacity-[0.72] shadow-[0_8px_24px_rgba(0,0,0,0.02)] relative select-none"
        id={`scene-card-joined-${card.id}`}
      >
        {/* 1. Card Header Area (【卡头区】) */}
        <div className="flex items-center mb-3.5 select-none shrink-0">
          <div className="px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0F6E56] text-[11px] font-black flex items-center gap-1 shadow-xxs">
            <Compass className="w-3.5 h-3.5 text-[#0F6E56]" />
            <span>午餐搭子</span>
          </div>
        </div>

        {/* 2. Main Content Area (【正文区】) */}
        <div className="text-[14px] leading-[1.7] text-[#474555] font-bold text-left mb-3.5 pr-2">
          今日，{card.sceneInfo?.joinedCount || 4} 位同期同事在 {areaLabel}「{venue}」拼桌。
        </div>

        {/* 3. Meeting Info Block (【碰头信息块（核心）】) */}
        <div className="bg-[#F6F5F2] border border-[#E4E2E2]/50 rounded-[12px] p-3 flex flex-col gap-2.5 mb-3.5 select-text">
          {/* Row 1: Map Icon + main detail */}
          <div className="flex items-start justify-between gap-2.5 text-left">
            <div className="flex min-w-0 items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#0F6E56] shrink-0 mt-0.5" />
              <p className="text-[13.5px] font-extrabold text-[#0B4A3A] leading-tight">
                {card.sceneInfo?.time?.replace('今日 ', '') || '12:15'} · {locationText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowVirtualMap((value) => !value)}
              aria-label={`打开${locationText}的地点导航`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#BFDCD3] bg-white/70 px-2.5 py-1 text-[11px] font-black text-[#0F6E56] transition hover:bg-white active:scale-[0.98]"
            >
              <Navigation className="h-3 w-3" />
              地点导航
            </button>
          </div>
          
          {/* Row 2: Message bubble Icon + passcode detail with highlighted "找和·拍拼桌的" in Teal #0F6E56 */}
          <div className="flex items-start gap-2.5 text-left">
            <MessageSquare className="w-4 h-4 text-[#0F6E56]/70 shrink-0 mt-0.5" />
            <div className="text-[12.5px] font-bold text-[#4C476E] leading-normal">
              碰头暗号：到了就说一句 <span className="text-[#0F6E56] font-black underline decoration-[#0F6E56]/30 pl-0.5 pr-0.5">“找和·拍拼桌的”</span>，对上就是同桌。
            </div>
          </div>
        </div>

        {showVirtualMap && (
          <div className="mb-3.5 rounded-[16px] border border-[#DCEBE6] bg-[#FBFDFB] p-3 text-left">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-black text-[#0B4A3A]">{diningLocation.fullName}</p>
                <p className="mt-0.5 text-[10.5px] font-bold text-[#8A86A3]">
                  {diningLocation.floor} · {diningLocation.zone}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-1 text-[10.5px] font-black text-[#0F6E56]">
                <Clock className="h-3 w-3" />
                约 {diningLocation.walkingMinutes} 分钟
              </div>
            </div>

            <div className="relative mb-3 h-[128px] overflow-hidden rounded-[14px] border border-[#E4EFEA] bg-[#EEF7F3]">
              <div className="absolute left-4 right-4 top-1/2 h-px bg-[#BFDCD3]" />
              <div className="absolute bottom-4 top-4 left-1/2 w-px bg-[#BFDCD3]" />
              <div className="absolute left-[10%] top-[18%] rounded-full bg-white/80 px-2 py-1 text-[9px] font-black text-[#8A86A3] shadow-xs">
                办公楼
              </div>
              <div className="absolute right-[8%] top-[14%] rounded-full bg-white/80 px-2 py-1 text-[9px] font-black text-[#8A86A3] shadow-xs">
                连廊
              </div>
              <div className="absolute bottom-[12%] left-[12%] rounded-full bg-white/80 px-2 py-1 text-[9px] font-black text-[#8A86A3] shadow-xs">
                食堂区
              </div>
              <div
                className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: `${diningLocation.mapPoint.x}%`, top: `${diningLocation.mapPoint.y}%` }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F6E56] text-white shadow-[0_8px_18px_rgba(15,110,86,0.22)]">
                  <MapPin className="h-4 w-4 fill-white/20" />
                </div>
                <span className="mt-1 rounded-full bg-white px-2 py-0.5 text-[9px] font-black text-[#0B4A3A] shadow-xs">
                  {diningLocation.venue}
                </span>
              </div>
            </div>

            <div className="rounded-[12px] bg-white/80 px-3 py-2">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-black text-[#0F6E56]">
                <Route className="h-3.5 w-3.5" />
                推荐路线
              </div>
              <ol className="space-y-1 text-[10.5px] font-bold leading-relaxed text-[#474555]">
                {diningLocation.routeSteps.map((step, index) => (
                  <li key={step} className="flex gap-2">
                    <span className="text-[#0F6E56]">{index + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-[10px] font-bold text-[#9A96AD]">
                {diningLocation.navigationTip} {diningLocation.crowdHint}。
              </p>
            </div>
          </div>
        )}

        {/* 4. Bottom Status and Rescind / Dismiss Area */}
        <div className="border-t border-[#E4E2E2]/80 pt-3.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-1.5">
            <HepaiIcon name="join" className="text-[16px]" toneClassName="text-[#0F6E56]" />
            <span className="text-[13.5px] font-extrabold text-[#474555]">
              已加入饭局
            </span>
          </div>

          <button
            type="button"
            onClick={handleRescind}
            className="px-3 py-1.5 text-[12px] font-bold text-[#7A7A9D] bg-[#FBF9F8]/50 border border-[#E4E2E2] rounded-full hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-all active:scale-97 cursor-pointer select-none"
          >
            去不了了
          </button>
        </div>
      </div>
    </div>
  );
}
