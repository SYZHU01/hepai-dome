import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  FileText,
  LayoutGrid,
  Mail,
  MessageSquare,
  Moon,
  Phone,
  Plus,
  Search,
  Settings,
  Sun,
  User,
  Users,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import MailAssistantPage from './MailAssistantPage';

export type DingTalkSidebarNav = 'messages' | 'phone' | 'contacts' | 'docs' | 'calendar' | 'more';
export type HepaiPluginId = 'hepai-client' | 'hepai-admin';

interface ChatPreview {
  id: string;
  name: string;
  preview?: string;
  time: string;
  avatar: string;
  avatarBg: string;
  tag?: string;
  tagColor?: string;
  icon?: 'mail' | 'sparkles' | 'brand';
}

const CHAT_PREVIEWS: ChatPreview[] = [
  {
    id: 'mail',
    name: '邮箱助手',
    time: '05-15',
    avatar: '邮',
    avatarBg: 'bg-[#FF8F1F]',
    tag: '服务号',
    tagColor: 'text-[#FF8F1F] bg-[#FFF3E8]',
    icon: 'mail',
  },
  {
    id: 'secretary',
    name: '钉钉小秘书',
    preview: '欢迎使用钉钉',
    time: '05-15',
    avatar: '秘',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'assistant',
    name: '智能工作助理',
    preview: '你好，我是你的智能助理',
    time: '05-15',
    avatar: '智',
    avatarBg: 'bg-[#0089FF]',
    tag: '机器人',
    tagColor: 'text-[#86909C] bg-[#F2F3F5]',
  },
  {
    id: 'ali-mail',
    name: '阿里邮箱',
    time: '05-15',
    avatar: '箱',
    avatarBg: 'bg-[#FF8F1F]',
  },
  {
    id: 'ding-helper',
    name: '钉钉小助手',
    time: '05-15',
    avatar: '助',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'attendance',
    name: '考勤打卡',
    time: '05-15',
    avatar: '勤',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'wiki',
    name: '企业百科',
    time: '05-15',
    avatar: '百',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'service',
    name: '智能客服',
    time: '05-15',
    avatar: '客',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'newbie',
    name: '新手体验群',
    time: '05-15',
    avatar: '新',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'security',
    name: '钉钉安全中心',
    time: '05-15',
    avatar: '安',
    avatarBg: 'bg-[#0089FF]',
  },
  {
    id: 'security-bot',
    name: '钉钉安全助手',
    time: '05-15',
    avatar: '盾',
    avatarBg: 'bg-[#0089FF]',
  },
];

const GROUP_ITEMS = ['消息', '置顶', '未读', '@我', '稍后处理', '单聊', '群聊', '标签', '我的会话', '免打扰'];

const HEPAI_CLIENT_CHAT_ID = 'hepai-client';

const NAV_ITEMS: Array<{ id: DingTalkSidebarNav; label: string; icon: typeof MessageSquare }> = [
  { id: 'messages', label: '消息', icon: MessageSquare },
  { id: 'phone', label: '电话', icon: Phone },
  { id: 'contacts', label: '通讯录', icon: Users },
  { id: 'docs', label: '文档', icon: FileText },
  { id: 'calendar', label: '日历', icon: CalendarDays },
  { id: 'more', label: '更多', icon: LayoutGrid },
];

interface DingTalkWebShellProps {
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

function ChatAvatar({ chat }: { chat: ChatPreview }) {
  if (chat.icon === 'mail') {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#FF8F1F] text-white">
        <Mail className="h-[18px] w-[18px]" strokeWidth={2} />
      </div>
    );
  }

  return (
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[13px] font-semibold text-white ${chat.avatarBg}`}>
      {chat.avatar}
    </div>
  );
}

function DingTalkTopBar({ onBackToEntryGate }: { onBackToEntryGate: () => void }) {
  return (
    <header className="flex h-[44px] shrink-0 items-center border-b border-[#E5E6EB] bg-[#F7F8FA] px-3">
      <div className="flex w-[52px] shrink-0 items-center justify-center">
        <button
          type="button"
          onClick={onBackToEntryGate}
          className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#0089FF] text-[11px] font-black text-white transition hover:brightness-110 active:scale-95"
          aria-label="返回入口选择"
          title="返回入口选择"
        >
          钉
        </button>
      </div>

      <div className="flex min-w-0 flex-1 justify-center px-4">
        <div className="flex h-8 w-full max-w-[420px] items-center gap-2 rounded-[8px] bg-white px-3 text-[#86909C] shadow-[inset_0_0_0_1px_#E5E6EB]">
          <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span className="truncate text-[13px]">搜索或提问 (⌘F)</span>
        </div>
      </div>

      <div className="flex w-[120px] shrink-0 items-center justify-end gap-1 text-[#86909C]">
        <button type="button" className="rounded-[6px] p-1.5 hover:bg-[#EDEEF0]">
          <Sun className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" className="rounded-[6px] p-1.5 hover:bg-[#EDEEF0]">
          <Moon className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" className="rounded-[6px] p-1.5 hover:bg-[#EDEEF0]">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}

function DingTalkNavRail({
  sidebarNav,
  activePlugin,
  lockedPlugin = null,
  isPanelEmbeddedClient,
  onNavClick,
  onOpenPlugin,
}: {
  sidebarNav: DingTalkSidebarNav;
  activePlugin: HepaiPluginId | null;
  lockedPlugin?: HepaiPluginId | null;
  isPanelEmbeddedClient: boolean;
  onNavClick: (nav: DingTalkSidebarNav) => void;
  onOpenPlugin: (plugin: HepaiPluginId) => void;
}) {
  const showClientPlugin = lockedPlugin === null || lockedPlugin === 'hepai-client';
  const showAdminPlugin = lockedPlugin === null || lockedPlugin === 'hepai-admin';
  return (
    <aside className="flex w-[52px] shrink-0 flex-col items-center border-r border-[#E5E6EB] bg-[#F7F8FA] py-2 select-none">
      <button
        type="button"
        className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F3FF] text-[#0089FF]"
      >
        <User className="h-4 w-4" strokeWidth={2} />
      </button>

      <div className="flex flex-1 flex-col items-center gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === sidebarNav && (!activePlugin || (item.id === 'messages' && isPanelEmbeddedClient));
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              onClick={() => onNavClick(item.id)}
              className={`flex h-9 w-9 items-center justify-center rounded-[8px] transition ${
                isActive
                  ? 'bg-[#E8F3FF] text-[#0089FF]'
                  : 'text-[#4E5969] hover:bg-[#EDEEF0]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col items-center gap-1 border-t border-[#E5E6EB] pt-2">
        {showClientPlugin ? (
          <button
            type="button"
            title="和·拍互助社区"
            onClick={() => onOpenPlugin('hepai-client')}
            className={`flex h-8 w-8 items-center justify-center rounded-[8px] transition ${
              activePlugin === 'hepai-client'
                ? 'bg-[#E8F3FF] ring-1 ring-[#0089FF]/20'
                : 'hover:bg-[#EDEEF0]'
            }`}
          >
            <BrandLogo className="h-6 w-6 rounded-[6px]" />
          </button>
        ) : null}
        {showAdminPlugin ? (
          <button
            type="button"
            title="和·拍 HR 服务台"
            onClick={() => onOpenPlugin('hepai-admin')}
            className={`flex h-8 w-8 items-center justify-center rounded-[8px] transition ${
              activePlugin === 'hepai-admin'
                ? 'bg-[#E8F3FF] ring-1 ring-[#0089FF]/20'
                : 'hover:bg-[#EDEEF0]'
            }`}
          >
            <BrandLogo variant="admin" className="h-6 w-6 rounded-[6px]" />
          </button>
        ) : null}
        <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#4E5969] hover:bg-[#EDEEF0]">
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
}

function MessageGroupColumn({
  activeGroup,
  onSelectGroup,
}: {
  activeGroup: string;
  onSelectGroup: (group: string) => void;
}) {
  return (
    <section className="flex w-[132px] shrink-0 flex-col overflow-hidden border-r border-[#E5E6EB] bg-[#F7F8FA] min-h-0">
      <div className="flex h-[44px] shrink-0 items-center justify-between px-3">
        <span className="text-[13px] font-medium text-[#171A1D]">分组</span>
        <button type="button" className="rounded-[4px] p-1 text-[#86909C] hover:bg-[#EDEEF0]">
          <Settings className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {GROUP_ITEMS.map((group) => {
          const isActive = group === activeGroup;
          return (
            <button
              key={group}
              type="button"
              onClick={() => onSelectGroup(group)}
              className={`relative mb-0.5 flex w-full items-center rounded-[6px] px-0 py-2 text-left text-[13px] transition ${
                isActive
                  ? 'bg-[#EDEEF0] font-medium text-[#171A1D]'
                  : 'text-[#4E5969] hover:bg-[#EDEEF0]/70'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r bg-[#0089FF]" />
              )}
              <span className="pl-3">{group}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MessageListColumn({
  selectedChatId,
  hepaiChatSubtitle,
  showHepaiUnread,
  onSelectHepaiClient,
  onSelectChat,
}: {
  selectedChatId: string;
  hepaiChatSubtitle: string;
  showHepaiUnread: boolean;
  onSelectHepaiClient: () => void;
  onSelectChat: (chatId: string) => void;
}) {
  return (
    <section className="flex w-[248px] shrink-0 flex-col overflow-hidden border-r border-[#E5E6EB] bg-white min-h-0">
      <div className="flex h-[44px] shrink-0 items-center justify-between px-3">
        <span className="text-[13px] font-medium text-[#171A1D]">消息</span>
        <button type="button" className="rounded-[4px] p-1 text-[#86909C] hover:bg-[#F2F3F5]">
          <Plus className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-2">
        <button
          type="button"
          onClick={onSelectHepaiClient}
          className={`mb-0.5 flex w-full items-center gap-2.5 rounded-[8px] px-2 py-2 text-left transition ${
            selectedChatId === HEPAI_CLIENT_CHAT_ID ? 'bg-[#EDF3FE]' : 'hover:bg-[#F7F8FA]'
          }`}
        >
          <div className="relative shrink-0">
            <BrandLogo className="h-9 w-9 rounded-[8px]" />
            {showHepaiUnread ? (
              <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#FF4D4F] shadow-[0_0_0_1px_rgba(255,77,79,0.35)]" />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className={`truncate text-[13px] ${showHepaiUnread ? 'font-semibold text-[#171A1D]' : 'font-medium text-[#171A1D]'}`}>
                和·拍互助社区
              </span>
              {showHepaiUnread ? (
                <span className="flex h-[16px] min-w-[16px] shrink-0 items-center justify-center rounded-full bg-[#FF4D4F] px-1 text-[10px] font-semibold text-white">
                  1
                </span>
              ) : (
                <span className="shrink-0 text-[11px] text-[#86909C]">刚刚</span>
              )}
            </div>
            <p className={`mt-0.5 truncate text-[12px] ${showHepaiUnread ? 'font-semibold text-[#5640DA]' : 'text-[#5640DA]'}`}>
              {hepaiChatSubtitle}
            </p>
          </div>
        </button>

        {CHAT_PREVIEWS.map((chat) => {
          const isSelected = chat.id === selectedChatId;
          return (
            <button
              key={chat.id}
              type="button"
              onClick={() => onSelectChat(chat.id)}
              className={`mb-0.5 flex w-full items-center gap-2.5 rounded-[8px] px-2 py-2 text-left transition ${
                isSelected ? 'bg-[#EDF3FE]' : 'hover:bg-[#F7F8FA]'
              }`}
            >
              <ChatAvatar chat={chat} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <div className="flex min-w-0 items-center gap-1">
                    <span className="truncate text-[13px] font-medium text-[#171A1D]">{chat.name}</span>
                    {chat.tag ? (
                      <span className={`shrink-0 rounded-[4px] px-1 py-px text-[10px] leading-none ${chat.tagColor}`}>
                        {chat.tag}
                      </span>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-[11px] text-[#86909C]">{chat.time}</span>
                </div>
                {chat.preview ? (
                  <p className="mt-0.5 truncate text-[12px] text-[#86909C]">{chat.preview}</p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ContentPanelHeader({
  title,
  avatar,
  avatarBg,
  showMailIcon,
}: {
  title: string;
  avatar?: string;
  avatarBg?: string;
  showMailIcon?: boolean;
}) {
  return (
    <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E5E6EB] bg-white px-4">
      <div className="flex items-center gap-2.5">
        {showMailIcon ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#FF8F1F] text-white">
            <Mail className="h-4 w-4" strokeWidth={2} />
          </div>
        ) : avatar ? (
          <div className={`flex h-8 w-8 items-center justify-center rounded-[8px] text-[12px] font-semibold text-white ${avatarBg}`}>
            {avatar}
          </div>
        ) : null}
        <h3 className="text-[14px] font-medium text-[#171A1D]">{title}</h3>
      </div>
      <div className="flex items-center gap-1 text-[#86909C]">
        <button type="button" className="rounded-[6px] p-2 hover:bg-[#F2F3F5]">
          <Search className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" className="rounded-[6px] p-2 hover:bg-[#F2F3F5]">
          <Settings className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

export default function DingTalkWebShell({
  activePlugin,
  lockedPlugin = null,
  onOpenPlugin,
  onBackToEntryGate,
  onExitPlugin,
  renderPlugin,
  hepaiChatSubtitle = '你有一份入职大礼包',
  hepaiHasUnread = true,
  onHepaiCommunityRead,
}: DingTalkWebShellProps) {
  const [sidebarNav, setSidebarNav] = useState<DingTalkSidebarNav>('messages');
  const [activeGroup, setActiveGroup] = useState('消息');
  const [selectedChatId, setSelectedChatId] = useState('mail');

  const selectedChat = CHAT_PREVIEWS.find((item) => item.id === selectedChatId) ?? CHAT_PREVIEWS[0];
  const isHepaiClientSelected =
    selectedChatId === HEPAI_CLIENT_CHAT_ID && activePlugin === 'hepai-client';
  const isPanelEmbeddedClient = isHepaiClientSelected && sidebarNav === 'messages';
  const showHepaiUnread = hepaiHasUnread && activePlugin !== 'hepai-client';

  const handleNavClick = (nav: DingTalkSidebarNav) => {
    setSidebarNav(nav);
    onExitPlugin();
  };

  const handleOpenPlugin = (plugin: HepaiPluginId) => {
    if (lockedPlugin && plugin !== lockedPlugin) return;
    if (plugin === 'hepai-client') {
      setSidebarNav('messages');
      setSelectedChatId(HEPAI_CLIENT_CHAT_ID);
      onHepaiCommunityRead?.();
    }
    onOpenPlugin(plugin);
  };

  useEffect(() => {
    if (activePlugin === 'hepai-client') {
      setSidebarNav('messages');
      setSelectedChatId(HEPAI_CLIENT_CHAT_ID);
      onHepaiCommunityRead?.();
      return;
    }
    if (activePlugin === null && lockedPlugin === 'hepai-client') {
      setSidebarNav('messages');
      setSelectedChatId('mail');
    }
  }, [activePlugin, lockedPlugin, onHepaiCommunityRead]);

  const shellBody = activePlugin === 'hepai-admin' ? (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      {renderPlugin()}
    </div>
  ) : sidebarNav === 'messages' ? (
    <>
      <MessageGroupColumn activeGroup={activeGroup} onSelectGroup={setActiveGroup} />
      <MessageListColumn
        selectedChatId={selectedChatId}
        hepaiChatSubtitle={hepaiChatSubtitle}
        showHepaiUnread={showHepaiUnread}
        onSelectHepaiClient={() => handleOpenPlugin('hepai-client')}
        onSelectChat={(chatId) => {
          setSelectedChatId(chatId);
          onExitPlugin();
        }}
      />
      <main className="flex min-w-0 flex-1 flex-col bg-white">
        {isHepaiClientSelected ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F7F8FA]">
            {renderPlugin()}
          </div>
        ) : selectedChatId === 'mail' ? (
          <MailAssistantPage />
        ) : (
          <>
            <ContentPanelHeader
              title={selectedChat.name}
              avatar={selectedChat.avatar}
              avatarBg={selectedChat.avatarBg}
              showMailIcon={selectedChat.icon === 'mail'}
            />
            <div className="flex min-h-0 flex-1 items-center justify-center bg-white text-[13px] text-[#86909C]">
              选择左侧会话查看内容
            </div>
          </>
        )}
      </main>
    </>
  ) : (
    <main className="flex min-w-0 flex-1 flex-col items-center justify-center bg-white text-[#86909C]">
      <User className="mb-3 h-10 w-10 opacity-30" />
      <p className="text-[14px]">
        {NAV_ITEMS.find((item) => item.id === sidebarNav)?.label} 功能演示中
      </p>
    </main>
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F7F8FA]">
      <DingTalkTopBar onBackToEntryGate={onBackToEntryGate} />
      <div className="flex min-h-0 flex-1">
        <DingTalkNavRail
          sidebarNav={sidebarNav}
          activePlugin={activePlugin}
          lockedPlugin={lockedPlugin}
          isPanelEmbeddedClient={isPanelEmbeddedClient}
          onNavClick={handleNavClick}
          onOpenPlugin={handleOpenPlugin}
        />
        {shellBody}
      </div>
    </div>
  );
}
