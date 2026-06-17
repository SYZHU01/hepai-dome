import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Trash2, Heart, RefreshCw, Layers, Check, Download, 
  Smile, Award, Coffee, Zap, Moon, Scissors, Plus, Star
} from 'lucide-react';

interface MemoirCard {
  id: string;
  day: number;
  title: string;
  people: string;
  desc: string;
  sticker?: string;
  defaultRotate: number; // Small tilt for scrapbook realistic paper look
  themeBg: string;
  category: string;
}

const INITIAL_MEMOIR_CARDS: MemoirCard[] = [
  {
    id: 'm-1',
    day: 4,
    title: '🍔 3号餐厅「生煎生鲜」同期拼桌',
    people: '小张、小李及 3 位同期伙伴',
    desc: '初入职第四天，拿着第一张餐补券在最爱去的三号楼拼桌，局促间我们交换了在各大学府的奇特趣闻。拼的是饭，燃的是同期情！',
    sticker: '🦖 饭量惊人',
    defaultRotate: -2,
    themeBg: 'bg-amber-50/70 border-amber-100',
    category: '流转拼饭'
  },
  {
    id: 'm-2',
    day: 15,
    title: '💻 临晨安全网关上线战役',
    people: '老林师傅 · IT带教专家',
    desc: '第一次独立发布服务，卡在内网沙箱校验一直报错。林大侠端着热咖啡坐在我身边排查到凌晨，笑称：‘阿里开发哪能不背两个线上故障？’',
    sticker: '☕ 熬夜之王',
    defaultRotate: 3,
    themeBg: 'bg-blue-50/70 border-blue-100',
    category: '技术同行'
  },
  {
    id: 'm-3',
    day: 28,
    title: '☕ 空中花园的 15分钟心声茶会',
    people: '体验主管 徐徐',
    desc: '入职一个月的心态波折期，主管带我去天空之境玻璃回廊，没有聊KPI，只是吃着抹茶冰淇淋，吹吹微风，释怀了所有的焦虑。',
    sticker: '🌸 元气满满',
    defaultRotate: -1.5,
    themeBg: 'bg-emerald-50/70 border-emerald-100',
    category: '呼吸心放'
  },
  {
    id: 'm-4',
    day: 45,
    title: '⚡ 运动达人周末攀岩挑战',
    people: '运营阿杰、林师姐及5名战队伙伴',
    desc: '在求助盒子发帖召集的攀岩搭子！大家在15米岩壁下齐声对我呐喊“加油踩那个黄点！”，战胜了恐高症，第一次成功封顶。',
    sticker: '🧗 超人附体',
    defaultRotate: 2.5,
    themeBg: 'bg-purple-50/70 border-purple-100',
    category: '搭子周末'
  },
  {
    id: 'm-5',
    day: 60,
    title: '📝 预言答辩模拟预警',
    people: '林师兄及 2 位评审师姐',
    desc: '转正答辩前 30 天，师兄特意订了小会议室，严厉帮我解剖了 PPT 中数据链路的漏洞。虽然有点紧张，但确实避开了后期诸多大坑。',
    sticker: '🎓 战功卓越',
    defaultRotate: -3,
    themeBg: 'bg-rose-50/70 border-rose-100',
    category: '答辩备战'
  },
  {
    id: 'm-6',
    day: 83,
    title: '📷 届期同期新人结业大沙龙合影',
    people: '全届同期 42 位极客伙伴',
    desc: '从第一天的不相识到最后的拍肩拥抱，时光如白驹过隙。当快门闪过的瞬间，我们终于在此汇聚成了一股温暖而坚定的力量。',
    sticker: '🏆 我们毕业啦',
    defaultRotate: 1,
    themeBg: 'bg-[#FAF5FF] border-purple-200',
    category: '全员毕业'
  }
];

// Fun static stickers you can drag & drop or tap to place
const STICKERS_POOL = [
  { emoji: '✨', label: '发光' },
  { emoji: '🍀', label: '好运' },
  { emoji: '🔥', label: '给力' },
  { emoji: '💡', label: '顿悟' },
  { emoji: '🥤', label: '续命' },
  { emoji: '🎯', label: '通关' },
  { emoji: '🤝', label: '有你' }
];

interface MemoirScrapbookProps {
  toast: (msg: string) => void;
}

export default function MemoirScrapbook({ toast }: MemoirScrapbookProps) {
  const [cards, setCards] = useState<MemoirCard[]>(INITIAL_MEMOIR_CARDS);
  const [removedCards, setRemovedCards] = useState<MemoirCard[]>([]);
  const [themeSkin, setThemeSkin] = useState<'vintage' | 'sakura' | 'matcha'>('vintage');
  
  // Custom Stickers mapping on Card IDs
  const [activeCardStickers, setActiveCardStickers] = useState<Record<string, string[]>>({});
  const [selectedCardForStickers, setSelectedCardForStickers] = useState<string | null>(null);

  // Crop / Dismiss a memoir card
  const handleCropCard = (id: string) => {
    const cardObj = cards.find(c => c.id === id);
    if (!cardObj) return;

    setCards(prev => prev.filter(c => c.id !== id));
    setRemovedCards(prev => [...prev, cardObj]);
    toast(`✂️ 已在手账中隐藏 “Day ${cardObj.day}” 纪念卡，您可以拖动底部垃圾箱找回`);
  };

  // Restore card from recycle bin
  const handleRestoreCard = (id: string) => {
    const cardObj = removedCards.find(c => c.id === id);
    if (!cardObj) return;

    setRemovedCards(prev => prev.filter(c => c.id !== id));
    setCards(prev => {
      // Keep sorted by day code
      const list = [...prev, cardObj];
      return list.sort((a, b) => a.day - b.day);
    });
    toast(`♻️ 成功复原 “Day ${cardObj.day}” 纪念卡到时光手账本`);
  };

  // Add customized sticker stamp onto a card
  const handleAddSticker = (cardId: string, emoji: string) => {
    setActiveCardStickers(prev => {
      const current = prev[cardId] || [];
      if (current.includes(emoji)) {
        // Remove on re-tap
        return { ...prev, [cardId]: current.filter(e => e !== emoji) };
      }
      return { ...prev, [cardId]: [...current, emoji] };
    });
    toast(`🎨 手账贴纸“${emoji}”已贴置！`);
  };

  // Theme configuration details values
  const themeStyles = {
    vintage: {
      bg: 'bg-[#FCF7ED]', // warm paper
      border: 'border-[#EAE1D2]',
      title: 'text-amber-950 font-serif',
      cardBorder: 'dashed',
      tapeColor: 'bg-amber-200/50'
    },
    sakura: {
      bg: 'bg-[#FFFBFA]', // warm light pink
      border: 'border-[#FAD9D7]',
      title: 'text-rose-900',
      cardBorder: 'solid',
      tapeColor: 'bg-rose-200/40'
    },
    matcha: {
      bg: 'bg-[#FAFCF8]', // cozy pale tea green
      border: 'border-[#E2ECD5]',
      title: 'text-emerald-950',
      cardBorder: 'solid',
      tapeColor: 'bg-emerald-200/40'
    }
  };

  const currentTheme = themeStyles[themeSkin];

  return (
    <div className={`rounded-[28px] ${currentTheme.bg} border-2 ${currentTheme.border} p-4.5 space-y-4 shadow-inner relative select-none font-sans`}>
      
      {/* Tape Accents on top of scrapbook */}
      <div className="absolute top-[-10px] left-[35%] w-24 h-5 bg-white/40 border border-stone-200/30 backdrop-blur-xs rotate-[-1deg] shadow-xs select-none pointer-events-none" />
      <div className="absolute top-[-10px] right-[10%] w-12 h-5 bg-yellow-250/30 rotate-[3deg] border border-stone-250/20 shadow-xs pointer-events-none" />

      {/* Title block with handbook typography */}
      <div className="border-b border-stone-200/70 pb-3 text-left">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-mono font-bold text-amber-800 tracking-widest">
            和·拍 90天时光画卷 (极密手账版)
          </span>
          <Scissors className="w-3.5 h-3.5 text-stone-400 rotate-90" />
        </div>
        <h3 className="text-sm font-black text-stone-800 block mt-1 flex items-center gap-1.5">
          🎈 新人时光手账剪贴簿
        </h3>
        <p className="text-[10.5px] text-stone-500/90 leading-relaxed mt-1">
          亲爱的同期！此页面模拟 90 天手账日记本。你可以随意**隐藏或保留**回忆卡、切换手账纸张，以及点击卡片**贴上个性化专属徽章**。
        </p>
      </div>

      {/* Theme selector and toolbars */}
      <div className="flex items-center justify-between gap-1.5 bg-white/70 p-1.5 rounded-xl border border-stone-200/30 text-[10px]">
        <div className="flex items-center gap-1">
          <span className="text-stone-400 font-bold shrink-0">本质外皮:</span>
          <button 
            type="button" 
            onClick={() => setThemeSkin('vintage')}
            className={`px-2 py-1 rounded-md mb-0 cursor-pointer text-[9.5px] font-bold transition-all ${
              themeSkin === 'vintage' ? 'bg-[#92400E] text-white shadow-xs' : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
            }`}
          >
            📂 复古牛皮纸
          </button>
          <button 
            type="button" 
            onClick={() => setThemeSkin('sakura')}
            className={`px-2 py-1 rounded-md mb-0 cursor-pointer text-[9.5px] font-bold transition-all ${
              themeSkin === 'sakura' ? 'bg-[#BE123C] text-white shadow-xs' : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
            }`}
          >
            🌸 樱花马卡龙
          </button>
          <button 
            type="button" 
            onClick={() => setThemeSkin('matcha')}
            className={`px-2 py-1 rounded-md mb-0 cursor-pointer text-[9.5px] font-bold transition-all ${
              themeSkin === 'matcha' ? 'bg-[#065F46] text-white shadow-xs' : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
            }`}
          >
            🍵 静心轻茶
          </button>
        </div>
        
        {/* Reset button if some card have been hidden */}
        {removedCards.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setCards(INITIAL_MEMOIR_CARDS);
              setRemovedCards([]);
              setActiveCardStickers({});
              toast("✨ 时光本恢复出厂！所有的记忆点和贴纸已重置归位");
            }}
            className="text-stone-500 hover:text-[#5640DA] flex items-center gap-0.5 font-bold cursor-pointer hover:bg-white p-1 rounded transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>复原全部</span>
          </button>
        )}
      </div>

      {/* Grid flow layout for Polaroid Scrapbook pages */}
      <div className="space-y-4">
        {cards.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-stone-200/50 p-8 text-center text-stone-400 space-y-2">
            <span className="text-3xl select-none block">✂️📖</span>
            <p className="text-xs font-bold text-stone-500">所有的卡片都被你‘裁剪隐藏’了哦</p>
            <p className="text-[10px] text-stone-400">你可在最下方的时光垃圾桶中点击恢复，重拾往昔拼图</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 relative">
            <AnimatePresence mode="popLayout">
              {cards.map((c) => {
                const isSelectedForSticker = selectedCardForStickers === c.id;
                const stickersApplied = activeCardStickers[c.id] || [];

                return (
                  <motion.div
                    key={c.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ 
                      opacity: 1, 
                      scale: 1,
                      rotate: c.defaultRotate 
                    }}
                    exit={{ opacity: 0, scale: 0.85, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 25 }}
                    className={`bg-white rounded-[18px] p-4 text-left border shadow-xs relative group ${c.themeBg} ${
                      currentTheme.cardBorder === 'dashed' ? 'border-dashed border-stone-300' : 'border-stone-100'
                    }`}
                  >
                    {/* Simulated sticky washi tape overlay effect */}
                    <div className={`absolute top-[-8px] left-[40%] w-14 h-4.5 ${currentTheme.tapeColor} rotate-[-3deg] border border-white/50 shadow-xxs rounded-xs`} />
                    
                    {/* Corner Polaroid Stamp Day Number */}
                    <div className="absolute top-2.5 right-2.5 bg-stone-900 text-white font-mono text-[9px] font-black px-2 py-0.5 rounded-full rotate-2">
                      Day {c.day}
                    </div>

                    {/* Metadata Header line */}
                    <div className="flex items-center gap-1 text-[9px] text-[#7A7A9D] font-extrabold pb-1.5 border-b border-stone-100 mb-2">
                      <span className="bg-white text-stone-500 px-1 py-0.5 rounded border border-stone-200/55">{c.category}</span>
                      <span>与会：{c.people}</span>
                    </div>

                    <div className="space-y-1.5">
                      {/* Title */}
                      <h4 className="text-[11.5px] font-extrabold text-stone-850 tracking-tight flex items-center gap-1 pr-12">
                        {c.title}
                      </h4>
                      {/* Journal description text */}
                      <p className="text-[11px] text-stone-600 leading-relaxed italic font-normal">
                        “{c.desc}”
                      </p>
                    </div>

                    {/* Bottom Dynamic Stickers Wall & interactive toolbar */}
                    <div className="pt-2.5 border-t border-dashed border-stone-100 mt-2.5 flex items-center justify-between">
                      
                      {/* Applied Custom Sticker Stamps inside */}
                      <div className="flex items-center gap-1.5 min-h-[18px]">
                        {/* Default Sticker */}
                        <span className="text-[9.5px] bg-[#EEF2F6] border border-slate-200/60 font-semibold text-slate-600 px-1.5 py-0.5 rounded">
                          {c.sticker}
                        </span>

                        {/* Interactive Stickers custom applied */}
                        {stickersApplied.map((emoji, idx) => (
                          <motion.span
                            key={emoji + idx}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-xs filter drop-shadow-xs bg-white border border-stone-200/10 px-1 rounded-sm select-none relative"
                            title="点击卡片底部加号修剪或增减此章"
                          >
                            {emoji}
                          </motion.span>
                        ))}
                      </div>

                      {/* Handbook actions overlay panel */}
                      <div className="flex items-center gap-1.5">
                        
                        {/* Show Stamps Drawer trigger */}
                        <button
                          type="button"
                          onClick={() => setSelectedCardForStickers(isSelectedForSticker ? null : c.id)}
                          className={`p-1.5 rounded-lg text-[9.5px] font-bold flex items-center gap-0.5 transition-all cursor-pointer ${
                            isSelectedForSticker 
                              ? 'bg-purple-100 text-[#5640DA]' 
                              : 'bg-stone-50 text-stone-500 hover:text-[#5640DA] hover:bg-stone-100'
                          }`}
                          title="点缀卡通手账章"
                        >
                          <Smile className="w-3 h-3 text-[#5640DA]" />
                          <span>贴纸</span>
                        </button>

                        {/* Crop Scrapbook item button */}
                        <button
                          type="button"
                          onClick={() => handleCropCard(c.id)}
                          className="p-1.5 bg-stone-50 hover:bg-rose-50 hover:text-rose-600 text-stone-400 rounded-lg transition-all cursor-pointer"
                          title="在手账中裁剪丢弃此页"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>

                    {/* Interactive Stickers stamp choices panel popup inside layout context */}
                    {isSelectedForSticker && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-stone-50 p-2 rounded-xl mt-2 border border-stone-250/20 space-y-1.5 text-left select-none relative"
                      >
                        <span className="text-[9px] font-extrabold text-[#5640DA] block">
                          🎨 选择一个可撕贴纸，贴在上方回忆卡中 (再次点击撤销)：
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {STICKERS_POOL.map((st) => {
                            const isApplied = stickersApplied.includes(st.emoji);
                            return (
                              <button
                                key={st.emoji}
                                type="button"
                                onClick={() => handleAddSticker(c.id, st.emoji)}
                                className={`px-2 py-1 rounded text-xs flex items-center gap-0.5 transition-all border outline-hidden cursor-pointer ${
                                  isApplied 
                                    ? 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]' 
                                    : 'bg-white text-stone-600 hover:bg-stone-100 border-[#E4E4E7]'
                                }`}
                              >
                                <span>{st.emoji}</span>
                                <span className="text-[8.5px] text-stone-400 font-normal">{st.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Recycled Cards (Trash Bin) Drawer if cards have been cropped */}
      {removedCards.length > 0 && (
        <div className="bg-stone-100/60 border border-dashed border-stone-200 rounded-[20px] p-3 text-left space-y-2 select-none">
          <span className="text-[9.5px] font-black text-rose-500 uppercase tracking-wider block flex items-center gap-1">
            <Scissors className="w-3 h-3 text-rose-450" />
            裁剪下来的回忆小样库 ({removedCards.length}个隐藏记忆点)
          </span>

          <div className="flex flex-wrap gap-1.5">
            {removedCards.map(rc => (
              <button
                key={rc.id}
                type="button"
                onClick={() => handleRestoreCard(rc.id)}
                className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 hover:text-emerald-700 text-stone-500 text-[10px] font-bold rounded-lg border border-stone-200 flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-xxs"
                title="点击将回忆缝补回手账页"
              >
                <span>♻️ Day {rc.day}</span>
                <span className="text-stone-305">({rc.category})</span>
                <span className="px-1 bg-amber-100 text-amber-800 text-[8.5px] rounded border border-amber-200">
                  缝补 +
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Save Draft/Export Album simulated button */}
      <div className="pt-2 border-t border-stone-200/50 flex gap-2">
        <button
          type="button"
          onClick={() => toast("已将当前个性化手账贴纸大盘渲染打包！成功转存至 你的钉钉“新人画卷.pdf” 和本届同期纪念册。 🌟")}
          className="flex-1 bg-stone-900 border border-stone-950 hover:bg-stone-850 text-white font-bold py-2.5 rounded-xl text-[11px] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.2px]" />
          <span>下载我的时光手账 (带装饰)</span>
        </button>
      </div>

    </div>
  );
}
