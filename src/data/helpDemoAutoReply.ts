import type { HelpLeaning } from './helpBoxSamples';

/** 演示用：发布求助 /「我问过的」示例从第几天开始展示 */
export const HELP_DEMO_PUBLISH_DAY = 5;

/** 演示用：打开发布页可一键填入的示例求助 */
export const HELP_DEMO_PREFILL = {
  title: '晚上剪片没提审批算加班吗',
  content:
    '昨天赶急稿在公司剪到了晚上 11 点，但事前忘记在系统里提加班审批了。这种未经审批自行滞留的情况还能核算加班吗？',
  leaning: 'work' as HelpLeaning,
};

export interface DemoAutoReplyProfile {
  author: string;
  avatar: string;
  department: string;
  content: string;
}

export const buildDemoAutoReply = (
  title: string,
  content: string,
  leaning: HelpLeaning = 'uncertain',
): DemoAutoReplyProfile => {
  const text = `${title} ${content}`;

  if (/加班|审批|调休|滞留|熬夜|跟播/.test(text)) {
    return {
      author: 'HR 同事',
      avatar: 'H',
      department: '综合管理部',
      content:
        '所有加班须于事前通过系统提交审批，明确事由、预计时长及交付成果；未经审批自行滞留公司者，不计入加班核算。已发生的情况可尽快补说明，由主管确认是否属项目紧急工作。周末或节假日项目加班按 1:1 核发调休，须在 3 个月内休完。',
    };
  }

  if (/报销|采购|道具|发票|打车|投流|千川|薯条/.test(text)) {
    return {
      author: '财务同事',
      avatar: '财',
      department: '综合管理部',
      content:
        '单笔 ≤ 2000 元：经办人 → 部门主管 → 财务部 → 出纳排款，附发票和订单截图。2000–10000 元需财务经理和分管副总审批；超过 10000 元须总经理终审。建议事前走预算申请，事后按报销流程提交。',
    };
  }

  if (/打印机|打印|IP地址|驱动|办公打印/.test(text)) {
    return {
      author: '行政同事',
      avatar: '行',
      department: '综合管理部',
      content:
        '可在工作台搜索「办公打印」，按楼层查看连接说明。首次直连一般需要行政或 IT 协助开通权限并推送驱动，建议提交行政支持工单并写明工位楼层。',
    };
  }

  if (/器材|无人机|镜头|相机|电影机|设备|领用|炸机|损坏/.test(text)) {
    return {
      author: '行政同事',
      avatar: '行',
      department: '综合管理部',
      content:
        '高价值拍摄设备须在行政部做纸质或线上领用登记，并写明归还日期。因个人疏忽导致损坏的，借用人承担折旧后修理费或赔偿，最高不超过设备当前市场价值的 70%。发生后请立即报损登记，不要自行估价。',
    };
  }

  if (/版权|bgm|音乐|字体|素材|商单|广告法|敏感/.test(text)) {
    return {
      author: '合规同事',
      avatar: '合',
      department: '综合管理部',
      content:
        '严禁使用未经授权的字体、图片、背景音乐和影视切片，应使用公司商用素材库或已采购授权。商单内容须走策划起草 → 运营主管复审 → 内容总监/副总终审，并核对广告法禁用词与客户确认函。',
    };
  }

  if (/账号|离职|抖音|小红书|私域|导流|绑定/.test(text)) {
    return {
      author: '账号管理员',
      avatar: '账',
      department: '内容运营部',
      content:
        '在职期间由公司分配或主要利用公司条件运营的账号，所有权归公司。即使用个人手机号实名，离职时仍须配合完成主体变更与管理员解绑。严禁私自改密码、删稿、注销账号或向外部导流。',
    };
  }

  if (/请假|病假|年假|迟到|打卡|弹性|旷工/.test(text)) {
    return {
      author: 'HR 同事',
      avatar: 'H',
      department: '综合管理部',
      content:
        '请假 3 天以上须主管 → 人事 → 副总/总经理终审，除急病外提前 2 天提交。单月迟到/早退 3 次以内（每次 15 分钟内）不扣款，第 4 次起每次扣绩效 50 元。弹性工时需主管和人事批准，每周累计不低于 40 小时。',
    };
  }

  if (leaning === 'life' || /咖啡|搭子|桌游|livehouse|游戏|干饭|宠物/.test(text)) {
    return {
      author: '匿名同期',
      avatar: '👤',
      department: '内容运营部',
      content:
        '这类生活类问题没有统一制度答案，但可以先在同期群里问问。我这边也感兴趣，可以钉钉私聊约个时间，一起试试～',
    };
  }

  return {
    author: '匿名同期',
    avatar: '👤',
    department: '内容运营部',
    content:
      '欢迎来问！制度类问题建议在工作台搜索「员工管理规章制度」，或联系综合管理部确认。如果是业务流程，也可以先问直属主管，避免自己猜规则。',
  };
};

/** 「我来答」演示：按题目预填的解答草稿（第一人称、可微调后提交） */
const HELP_DEMO_ANSWER_DRAFT_BY_ID: Record<string, string> = {
  'help-q-peer-001':
    '可在工作台搜索「办公打印」，按楼层查看连接说明。首次直连一般需要行政或 IT 协助开通权限并推送驱动，建议提交行政支持工单并写明工位楼层。',
  'help-q-014':
    '同学别慌，先走行政部的设备报损和定损流程，不要自己估价。公司制度写明：因个人疏忽导致损坏的，借用人承担折旧后修理费或赔偿，最高不超过设备当前市场价值的 70%，不会更高。建议尽快提交事故说明和现场照片，让设备管理员登记处理。',
};

export const buildDemoAnswerDraft = (
  questionId: string,
  title: string,
  content: string,
  leaning: HelpLeaning = 'work',
): string => {
  if (HELP_DEMO_ANSWER_DRAFT_BY_ID[questionId]) {
    return HELP_DEMO_ANSWER_DRAFT_BY_ID[questionId];
  }

  const policy = buildDemoAutoReply(title, content, leaning);
  return `补充一下制度口径：${policy.content}`;
};
