import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Edit3,
  HeartHandshake,
  Inbox,
  MessageSquareText,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

interface AdminLayoutProps {
  toast: (msg: string) => void;
}

type DispatchStatus = 'pending' | 'approved' | 'paused';

interface DispatchTask {
  id: string;
  cardLabel: '场子卡' | '同期卡' | '信息卡';
  reason: string;
  previewTitle: string;
  previewBody: string;
  audience: string;
  status: DispatchStatus;
}

const INITIAL_DISPATCH_TASKS: DispatchTask[] = [
  {
    id: 'dispatch-scene',
    cardLabel: '场子卡',
    reason: '大盘监测到本周五前多个批次情绪标签偏低，周末前整体活跃度下降。',
    previewTitle: '轻松局推荐',
    previewBody: '周五下午 4 点，3 号餐厅有场不限部门的飞行棋局，去放松一下？',
    audience: '本周在职新人 · 自愿接收',
    status: 'pending',
  },
  {
    id: 'dispatch-peer',
    cardLabel: '同期卡',
    reason: '研发中心 B 批次 4 位新人入职满 30 天，跨部门连接数仍为 0，陷入社交孤岛。',
    previewTitle: '同期伙伴',
    previewBody: '你的同期小张也喜欢 #LiveHouse，今天中午要不要一起拼个饭？',
    audience: '研发中心 B 批次 · D30',
    status: 'pending',
  },
  {
    id: 'dispatch-info',
    cardLabel: '信息卡',
    reason: '求助盒子里「医疗报销」类提问近期激增，新人遇到共性流程卡点。',
    previewTitle: '办事指南',
    previewBody: '一图看懂试用期补充医疗报销流程。',
    audience: '全员新人 · 一键广播',
    status: 'pending',
  },
];

const focusGroups = [
  {
    id: 'focus-1',
    name: '研发中心 B 批次',
    detail: '入职 30 天，跨部门连接数偏少',
    count: 14,
    tone: 'amber',
  },
  {
    id: 'focus-2',
    name: '运营中心 C 批次',
    detail: '入职前两周，主动浏览与互动偏少',
    count: 8,
    tone: 'indigo',
  },
  {
    id: 'focus-3',
    name: '产品中心 A 批次',
    detail: '求助盒子里仍有少量问题等待回应',
    count: 5,
    tone: 'emerald',
  },
];

const historyItems = [
  '已放行：信息卡 · 全员新人医疗报销指南',
  '已暂缓：场子卡 · 本周在职新人',
  '已放行：同期卡 · 研发中心 B 批次',
];

const metricCards = [
  {
    label: '求助盒子解决率',
    value: '96.5%',
    delta: '+5.8%',
    color: '#12B981',
    description: '同批新人提问被回应并结案的比例。',
  },
  {
    label: '跨部门连接覆盖率',
    value: '64.2%',
    delta: '+1.4%',
    color: '#5640DA',
    description: '入职 30 天内产生跨部门连接的比例。',
  },
  {
    label: '新员工活跃度',
    value: '78.4%',
    delta: '+3.4%',
    color: '#2F80ED',
    description: '近期主动打开、浏览或互动的新人比例。',
  },
];

export default function AdminLayout({
  toast,
}: AdminLayoutProps) {
  const [dispatchTasks, setDispatchTasks] = useState<DispatchTask[]>(INITIAL_DISPATCH_TASKS);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>('dispatch-scene');

  const pendingTasks = useMemo(
    () => dispatchTasks.filter((task) => task.status === 'pending'),
    [dispatchTasks],
  );

  const approveTask = (task: DispatchTask) => {
    setDispatchTasks((prev) => prev.map((item) => (
      item.id === task.id ? { ...item, status: 'approved' } : item
    )));
    toast(`已批准推送「${task.cardLabel}」，将无痕送达新人每日一卡。`);
  };

  const pauseTask = (task: DispatchTask) => {
    setDispatchTasks((prev) => prev.map((item) => (
      item.id === task.id ? { ...item, status: 'paused' } : item
    )));
    toast(`已暂缓「${task.cardLabel}」推送。`);
  };

  const sendCareCard = (groupName: string) => {
    toast(`已为「${groupName}」准备一张关怀卡，等待右侧确认发送。`);
    if (!dispatchTasks.some((task) => task.id === `care-${groupName}`)) {
      const nextTask: DispatchTask = {
        id: `care-${groupName}`,
        cardLabel: '信息卡',
        reason: `${groupName} 近期互动偏少，适合补一张轻量办事指引。`,
        previewTitle: '办事指南',
        previewBody: '这周常用流程入口整理好了，需要时点开看看就好。',
        audience: groupName,
        status: 'pending',
      };
      setDispatchTasks((prev) => [nextTask, ...prev]);
      setExpandedTaskId(nextTask.id);
    }
  };

  return (
    <div id="admin-root" className="flex h-full min-h-0 w-full flex-col bg-[#F6F8FB] text-[#172033] font-sans antialiased select-none">
      <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#E8ECF2] bg-white px-8">
        <div className="flex items-center gap-3">
          <BrandLogo variant="admin" className="h-10 w-10 rounded-xl shadow-sm" />
          <div>
            <h1 className="text-base font-black tracking-tight">和·拍 HR 服务台</h1>
            <p className="text-[11px] text-[#8792A8] font-semibold mt-0.5">
              看一眼状态，递一张纸条
            </p>
          </div>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-8 py-7">
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)] gap-6 max-w-[1440px] mx-auto">
          <section className="space-y-5">
            <div className="rounded-[24px] bg-white border border-[#E8ECF2] shadow-[0_10px_28px_rgba(15,23,42,0.04)] p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-black text-[#5640DA]">生态雷达</p>
                  <h2 className="text-xl font-black mt-1">新人融入概览</h2>
                </div>
                <span className="rounded-full bg-[#ECFDF5] text-[#0E9F6E] border border-[#BFF3DA] px-3 py-1 text-[11px] font-black">
                  今日稳定
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5">
                {metricCards.map((metric) => (
                  <div key={metric.label} className="rounded-[20px] border border-[#EDF0F5] bg-[#FCFCFD] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-[#6B7280]">{metric.label}</span>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-white border border-[#E8ECF2] px-2 py-0.5 text-[10px] font-black" style={{ color: metric.color }}>
                        <ArrowUpRight className="h-3 w-3" />
                        {metric.delta}
                      </span>
                    </div>
                    <div className="mt-3 text-3xl font-black tracking-tight">{metric.value}</div>
                    <div className="mt-3 h-1.5 rounded-full bg-[#EEF2F7] overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: metric.value, backgroundColor: metric.color }} />
                    </div>
                    <p className="mt-3 text-[10.5px] leading-relaxed text-[#8792A8] font-semibold">{metric.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] bg-white border border-[#E8ECF2] shadow-[0_10px_28px_rgba(15,23,42,0.04)] p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] font-black text-[#5640DA]">群体关注清单</p>
                  <h3 className="text-base font-black mt-1">需要顺手递一张关怀卡的批次</h3>
                </div>
                <span className="text-[11px] text-[#8792A8] font-semibold">仅显示群体趋势</span>
              </div>

              <div className="space-y-3">
                {focusGroups.map((group) => (
                  <div key={group.id} className="rounded-[18px] border border-[#EDF0F5] bg-[#FCFCFD] p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${
                          group.tone === 'amber' ? 'bg-[#F5A524]' : group.tone === 'indigo' ? 'bg-[#5640DA]' : 'bg-[#12B981]'
                        }`} />
                        <p className="text-sm font-black text-[#20263A]">{group.name}</p>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-[#8792A8]">{group.detail}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] font-black text-[#6B7280]">{group.count} 人</span>
                      <button
                        type="button"
                        onClick={() => sendCareCard(group.name)}
                        className="rounded-full bg-[#F7F5FF] border border-[#DDD7FF] px-3.5 py-2 text-[11px] font-black text-[#6E5DF6] hover:bg-white transition-colors"
                      >
                        推送关怀卡
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5">
            <div className="rounded-[24px] bg-white border border-[#E8ECF2] shadow-[0_10px_28px_rgba(15,23,42,0.04)] p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-[11px] font-black text-[#5640DA]">调度中心</p>
                  <h2 className="text-xl font-black mt-1">智能待办策略</h2>
                </div>
                <span className="rounded-full bg-[#F7F5FF] text-[#6E5DF6] border border-[#DDD7FF] px-3 py-1 text-[11px] font-black">
                  {pendingTasks.length} 项待确认
                </span>
              </div>

              <div className="space-y-3">
                {dispatchTasks.map((task) => {
                  const isExpanded = expandedTaskId === task.id;
                  return (
                    <div
                      key={task.id}
                      className={`rounded-[20px] border p-4 transition-all ${
                        task.status === 'approved'
                          ? 'border-[#BFF3DA] bg-[#F4FFF9]'
                          : task.status === 'paused'
                            ? 'border-[#E8ECF2] bg-[#F7F8FA] opacity-75'
                            : 'border-[#E7E2FF] bg-[#FCFBFF]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                        className="w-full flex items-start justify-between gap-4 text-left"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-[#5640DA]" />
                            <p className="text-sm font-black text-[#20263A]">{task.audience}</p>
                          </div>
                          <p className="mt-1.5 text-[11px] font-semibold text-[#6B7280] leading-relaxed">{task.reason}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {task.status === 'approved' && (
                            <span className="rounded-full bg-[#DDFBEF] px-2.5 py-1 text-[10px] font-black text-[#0E9F6E]">
                              已放行
                            </span>
                          )}
                          {task.status === 'paused' && (
                            <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-black text-[#8792A8]">
                              已暂缓
                            </span>
                          )}
                          <ChevronDown className={`h-4 w-4 text-[#8792A8] transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="mt-4 space-y-4">
                          <div className="rounded-[18px] border border-[#E8ECF2] bg-white p-4">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-[11px] font-black text-[#5640DA]">
                                <MessageSquareText className="h-3.5 w-3.5" />
                                C 端每日一卡预览
                              </div>
                              <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${
                                task.cardLabel === '场子卡'
                                  ? 'bg-[#E3F8FF] text-[#0891B2]'
                                  : task.cardLabel === '同期卡'
                                    ? 'bg-[#F0EFFF] text-[#5640DA]'
                                    : 'bg-[#FFF3E3] text-[#B45309]'
                              }`}>
                                {task.cardLabel}
                              </span>
                            </div>
                            <h4 className="mt-3 text-sm font-black text-[#20263A]">{task.previewTitle}</h4>
                            <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#5C6475] font-semibold">{task.previewBody}</p>
                          </div>

                          {task.status === 'pending' && (
                            <div className="grid grid-cols-3 gap-2.5">
                              <button
                                type="button"
                                onClick={() => approveTask(task)}
                                className="rounded-[14px] bg-[#5640DA] px-3 py-2.5 text-[11px] font-black text-white hover:brightness-105 transition-all flex items-center justify-center gap-1.5"
                              >
                                <Check className="h-3.5 w-3.5" />
                                批准发送
                              </button>
                              <button
                                type="button"
                                onClick={() => toast('文案微调已打开，当前为演示态。')}
                                className="rounded-[14px] border border-[#E8ECF2] bg-white px-3 py-2.5 text-[11px] font-black text-[#6B7280] hover:text-[#5640DA] transition-colors flex items-center justify-center gap-1.5"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                微调文案
                              </button>
                              <button
                                type="button"
                                onClick={() => pauseTask(task)}
                                className="rounded-[14px] border border-[#E8ECF2] bg-white px-3 py-2.5 text-[11px] font-black text-[#6B7280] hover:text-[#C2410C] transition-colors flex items-center justify-center gap-1.5"
                              >
                                <X className="h-3.5 w-3.5" />
                                暂不需要
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {pendingTasks.length === 0 && (
                <div className="mt-4 rounded-[20px] border border-[#E8ECF2] bg-[#FCFCFD] p-8 text-center">
                  <Inbox className="mx-auto h-8 w-8 text-[#5640DA]" />
                  <p className="mt-3 text-sm font-black text-[#20263A]">今日的新人关怀已全部稳妥送达</p>
                  <p className="mt-1 text-[11px] font-semibold text-[#8792A8]">暂无新的待办策略。</p>
                </div>
              )}
            </div>

            <div className="rounded-[24px] bg-white border border-[#E8ECF2] shadow-[0_10px_28px_rgba(15,23,42,0.04)] p-5">
              <div className="flex items-center gap-2 mb-4">
                <Clock3 className="h-4 w-4 text-[#5640DA]" />
                <h3 className="text-base font-black">推送历史流</h3>
              </div>
              <div className="space-y-2.5">
                {historyItems.map((item) => (
                  <div key={item} className="rounded-[14px] border border-[#EDF0F5] bg-[#FCFCFD] px-3.5 py-2.5 text-[11.5px] font-semibold text-[#5C6475]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <footer className="max-w-[1440px] mx-auto mt-6 rounded-[18px] border border-[#DDE7F0] bg-white/80 px-5 py-3 flex items-center justify-between text-[11px] font-semibold text-[#6B7280]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#12B981]" />
            本看板仅展示匿名群体趋势，所有个人情绪与详细足迹仅存在于用户本地。
          </span>
          <span className="inline-flex items-center gap-2 text-[#5640DA] font-black">
            <HeartHandshake className="h-4 w-4" />
            服务台模式
          </span>
        </footer>
      </main>
    </div>
  );
}
