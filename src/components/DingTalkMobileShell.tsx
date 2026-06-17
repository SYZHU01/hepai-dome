import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  FileText,
  LayoutGrid,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Users,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import MailAssistantPage from './MailAssistantPage';
import { CHAT_PREVIEWS, HEPAI_CLIENT_CHAT_ID, type ChatPreview } from '../data/dingTalkShellData';
import type { HepaiPluginId } from './DingTalkWebShell';

type MobileTab = 'messages' | 'workbench' | 'contacts' | 'docs' | 'more';
type MessageFilter = '消息' | '置顶' | '未读';

interface DingTalkMobileShellProps {
  activePlugin: HepaiPluginId | null;
  lockedPlugin?: HepaiPluginId | null;
  onOpenPlugin: (plugin: HepaiPluginId) => void;
  onBackToEntryGate: () => void;
  onExitPlugin: () => void;
  renderPlugin: () => React.ReactNode;
  hepaiChatSubtitle?: string;
  hepaiHasUnread?: boolean;
  onHepaiCommunityRead?: () => void;
}

function MobileChatAvatar({ chat }: { chat: ChatPreview }) {
  if (chat.icon === 'mail') {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#FF8F1F] text-white">
        <Mail className="h-5 w-5" strokeWidth={2} />
      </div>
    );
  }

  return (
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-[14px] font-semibold text-white ${chat.avatarBg}`}>
      {chat.avatar}
    </div>
  );
}

export default function DingTalkMobileShell({
  activePlugin,
  lockedPlugin = null,
  onOpenPlugin,
  onBackToEntryGate,
  onExitPlugin,
  renderPlugin,
  hepaiChatSubtitle = '你有一份入职大礼包',
  hepaiHasUnread = true,
  onHepaiCommunityRead,
}: DingTalkMobileShellProps) {
  const [activeTab, setActiveTab] = useState<MobileTab>('messages');
  const [messageFilter, setMessageFilter] = useState<MessageFilter>('消息');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [showNotificationBanner, setShowNotificationBanner] = useState(true);

  const isHepaiOpen =
    activePlugin === 'hepai-client' && selectedChatId === HEPAI_CLIENT_CHAT_ID;
  const selectedChat = selectedChatId
    ? CHAT_PREVIEWS.find((item) => item.id === selectedChatId)
    : undefined;

  const handleOpenHepai = () => {
    setActiveTab('messages');
    setSelectedChatId(HEPAI_CLIENT_CHAT_ID);
    onHepaiCommunityRead?.();
    onOpenPlugin('hepai-client');
  };

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    onExitPlugin();
  };

  const handleBackToMessageList = () => {
    setSelectedChatId(null);
    onExitPlugin();
  };

  useEffect(() => {
    if (activePlugin === 'hepai-client') {
      setActiveTab('messages');
      setSelectedChatId(HEPAI_CLIENT_CHAT_ID);
      onHepaiCommunityRead?.();
    }
  }, [activePlugin, onHepaiCommunityRead]);

  if (isHepaiOpen) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[#E5E6EB] bg-white px-3">
          <button
            type="button"
            onClick={handleBackToMessageList}
            className="flex items-center gap-0.5 text-[15px] text-[#0089FF]"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
            <span>消息</span>
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[16px] font-semibold text-[#171A1D]">和·拍互助社区</p>
          </div>
          <div className="w-[52px]" />
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {renderPlugin()}
        </div>
      </div>
    );
  }

  if (selectedChatId === 'mail') {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[#E5E6EB] bg-white px-3">
          <button
            type="button"
            onClick={handleBackToMessageList}
            className="flex items-center gap-0.5 text-[15px] text-[#0089FF]"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
            <span>消息</span>
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[16px] font-semibold text-[#171A1D]">邮箱助手</p>
          </div>
          <div className="w-[52px]" />
        </header>
        <MailAssistantPage />
      </div>
    );
  }

  if (selectedChatId && selectedChat) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[#E5E6EB] bg-white px-3">
          <button
            type="button"
            onClick={handleBackToMessageList}
            className="flex items-center gap-0.5 text-[15px] text-[#0089FF]"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
            <span>消息</span>
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[16px] font-semibold text-[#171A1D]">{selectedChat.name}</p>
          </div>
          <div className="w-[52px]" />
        </header>
        <div className="flex min-h-0 flex-1 items-center justify-center bg-[#F7F8FA] px-6 text-center text-[13px] text-[#86909C]">
          选择左侧会话查看内容
        </div>
      </div>
    );
  }

  const bottomTabs: Array<{ id: MobileTab; label: string; icon: typeof MessageSquare }> = [
    { id: 'messages', label: '消息', icon: MessageSquare },
    { id: 'workbench', label: '工作台', icon: LayoutGrid },
    { id: 'contacts', label: '通讯录', icon: Users },
    { id: 'docs', label: '文档', icon: FileText },
    { id: 'more', label: '更多', icon: LayoutGrid },
  ];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F2F3F5]">
      <header className="shrink-0 bg-white px-3 pb-2 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToEntryGate}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F3FF] text-[12px] font-black text-[#0089FF]"
            title="返回入口选择"
          >
            朱
          </button>
          <div className="min-w-0 flex-1 rounded-[8px] bg-[#F2F3F5] px-3 py-2 text-[14px] text-[#86909C]">
            搜索
          </div>
          <button type="button" className="rounded-full p-2 text-[#4E5969]">
            <Bell className="h-5 w-5" strokeWidth={1.8} />
          </button>
          <button type="button" className="rounded-full p-2 text-[#4E5969]">
            <Plus className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {[
            { label: '日历', icon: CalendarDays },
            { label: '待办', icon: CheckSquare },
            { label: 'DING', icon: Bell },
            { label: '通话', icon: Phone },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.label} type="button" className="flex flex-col items-center gap-1 py-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F7F8FA] text-[#0089FF]">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </div>
                <span className="text-[11px] font-medium text-[#4E5969]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {activeTab === 'messages' ? (
        <>
          {showNotificationBanner && (
            <div className="mx-3 mt-2 shrink-0 rounded-[10px] bg-[#E8F3FF] px-3 py-2.5">
              <p className="text-[12px] font-semibold text-[#171A1D]">你可能错过重要信息</p>
              <p className="mt-0.5 text-[11px] text-[#4E5969]">通知已关闭，建议前往设置中打开。</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  className="rounded-full bg-[#0089FF] px-3 py-1 text-[11px] font-semibold text-white"
                >
                  去设置中打开
                </button>
                <button
                  type="button"
                  onClick={() => setShowNotificationBanner(false)}
                  className="text-[11px] font-medium text-[#86909C]"
                >
                  关闭
                </button>
              </div>
            </div>
          )}

          <div className="mx-3 mt-2 flex shrink-0 gap-4 border-b border-[#E5E6EB] bg-white px-1">
            {(['消息', '置顶', '未读'] as MessageFilter[]).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setMessageFilter(filter)}
                className={`border-b-2 py-2.5 text-[14px] font-medium transition ${
                  messageFilter === filter
                    ? 'border-[#0089FF] text-[#0089FF]'
                    : 'border-transparent text-[#4E5969]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-white">
            <button
              type="button"
              onClick={handleOpenHepai}
              className="flex w-full items-center gap-3 border-b border-[#F2F3F5] px-4 py-3 text-left active:bg-[#F7F8FA]"
            >
              <div className="relative shrink-0">
                <BrandLogo className="h-11 w-11 rounded-[10px]" />
                {hepaiHasUnread ? (
                  <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#FF4D4F]" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`truncate text-[15px] ${hepaiHasUnread ? 'font-semibold text-[#171A1D]' : 'font-medium text-[#171A1D]'}`}>
                    和·拍互助社区
                  </span>
                  {hepaiHasUnread ? (
                    <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[#FF4D4F] px-1 text-[10px] font-medium text-white">
                      1
                    </span>
                  ) : (
                    <span className="shrink-0 text-[11px] text-[#86909C]">刚刚</span>
                  )}
                </div>
                <p className={`mt-0.5 truncate text-[13px] ${hepaiHasUnread ? 'font-medium text-[#5640DA]' : 'text-[#86909C]'}`}>
                  {hepaiChatSubtitle}
                </p>
              </div>
            </button>

            {CHAT_PREVIEWS.map((chat) => (
              <button
                key={chat.id}
                type="button"
                onClick={() => handleSelectChat(chat.id)}
                className="flex w-full items-center gap-3 border-b border-[#F2F3F5] px-4 py-3 text-left active:bg-[#F7F8FA]"
              >
                <MobileChatAvatar chat={chat} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-[15px] font-medium text-[#171A1D]">{chat.name}</span>
                      {chat.tag ? (
                        <span className={`shrink-0 rounded-[4px] px-1 py-px text-[10px] leading-none ${chat.tagColor}`}>
                          {chat.tag}
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-[11px] text-[#86909C]">{chat.time}</span>
                  </div>
                  {chat.preview ? (
                    <p className="mt-0.5 truncate text-[13px] text-[#86909C]">{chat.preview}</p>
                  ) : null}
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <main className="flex min-h-0 flex-1 flex-col items-center justify-center bg-white text-[#86909C]">
          <p className="text-[14px]">
            {bottomTabs.find((item) => item.id === activeTab)?.label} 功能演示中
          </p>
        </main>
      )}

      <nav className="flex h-[52px] shrink-0 items-center justify-around border-t border-[#E5E6EB] bg-white pb-[env(safe-area-inset-bottom)]">
        {bottomTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSelectedChatId(null);
                onExitPlugin();
              }}
              className={`flex min-w-[52px] flex-col items-center justify-center gap-0.5 ${
                isActive ? 'text-[#0089FF]' : 'text-[#86909C]'
              }`}
            >
              {item.id === 'workbench' && (lockedPlugin === null || lockedPlugin === 'hepai-client') ? (
                <BrandLogo className="h-5 w-5 rounded-[5px]" />
              ) : (
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.8} />
              )}
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
