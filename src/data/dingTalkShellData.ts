export const HEPAI_CLIENT_CHAT_ID = 'hepai-client';

export interface ChatPreview {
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

export const CHAT_PREVIEWS: ChatPreview[] = [
  {
    id: 'newbie',
    name: '新手体验群',
    preview: '任务',
    time: '2020/5/15',
    avatar: '新',
    avatarBg: 'bg-[#0089FF]',
    tag: '普通群',
    tagColor: 'text-[#86909C] bg-[#F2F3F5]',
  },
  {
    id: 'mail',
    name: '邮箱助手',
    time: '05-15',
    avatar: '邮',
    avatarBg: 'bg-[#FF8F1F]',
    tag: '官方',
    tagColor: 'text-[#FF8F1F] bg-[#FFF3E8]',
    icon: 'mail',
  },
  {
    id: 'collab',
    name: '钉钉·协作空间',
    preview: 'wolai 案例管理已更新',
    time: '6月5日',
    avatar: '协',
    avatarBg: 'bg-[#0089FF]',
    tag: '官方',
    tagColor: 'text-[#FF8F1F] bg-[#FFF3E8]',
  },
  {
    id: 'secretary',
    name: '钉钉小秘书',
    preview: '您已成功退出企业',
    time: '5月29日',
    avatar: '秘',
    avatarBg: 'bg-[#0089FF]',
    tag: '官方',
    tagColor: 'text-[#FF8F1F] bg-[#FFF3E8]',
  },
  {
    id: 'security-bot',
    name: '钉钉安全助手',
    time: '5月27日',
    avatar: '盾',
    avatarBg: 'bg-[#0089FF]',
    tag: '官方',
    tagColor: 'text-[#FF8F1F] bg-[#FFF3E8]',
  },
  {
    id: 'wiki',
    name: '钉钉企典',
    time: '2020/5/28',
    avatar: '百',
    avatarBg: 'bg-[#0089FF]',
    tag: '机器人',
    tagColor: 'text-[#86909C] bg-[#F2F3F5]',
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
];
