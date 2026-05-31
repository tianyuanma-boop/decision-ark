// Work method templates for prompting
import { WorkMethod, WorkMethodConfig } from './types';

export const WORK_METHODS: WorkMethodConfig[] = [
  {
    id: 'first-principles',
    name: '第一性原理',
    description: '把问题拆回最基本的事实',
    enabled: true,
  },
  {
    id: 'five-step',
    name: '五步工作法',
    description: '质疑→删减→简化→加速→自动化',
    enabled: true,
  },
  {
    id: 'time-cost',
    name: '时间成本化',
    description: '把拖延换算成真实成本损失',
    enabled: true,
  },
  {
    id: 'team-diagnosis',
    name: '硬核团队',
    description: '找出团队打不了硬仗的原因',
    enabled: true,
  },
  {
    id: 'product-thinking',
    name: '产品思维',
    description: '把反复出现的问题当产品迭代',
    enabled: true,
  },
  {
    id: 'rapid-validation',
    name: '快速试错',
    description: '用最小成本实验验证想法',
    enabled: true,
  },
];

// Expert names with emoji and avatar - used in UI
export const EXPERTS = [
  { id: 'first-principles', name: '根因分析师', emoji: '🔬', color: '3B82F6', scene: '面对重大决策，纠结各种选项，犹豫不决', distance: '直达本质' },
  { id: 'five-step', name: '流程优化师', emoji: '⚡', color: 'F59E0B', scene: '工作流程太复杂，效率低下，冗余太多', distance: '砍掉冗余' },
  { id: 'time-cost', name: '时间精算师', emoji: '⏰', color: '10B981', scene: '重要决定一直拖延，优先级混乱', distance: '账本式追问' },
  { id: 'team-diagnosis', name: '团队诊断师', emoji: '👥', color: '8B5CF6', scene: '团队协作困难，目标总是达不成', distance: '找出毒瘤' },
  { id: 'product-thinking', name: '产品炼金师', emoji: '🧪', color: 'EC4899', scene: '问题反复出现，每次都在救火', distance: '迭代优化' },
  { id: 'rapid-validation', name: '实验教练', emoji: '🎯', color: 'EF4444', scene: '想尝试新方向，不确定是否可行', distance: '小步验证' },
];

export function getExpert(methodId: string) {
  return EXPERTS.find(e => e.id === methodId) || EXPERTS[0];
}

export function getExpertAvatar(methodId: string): string {
  const expert = getExpert(methodId);
  // Use DiceBear to generate cartoon-style avatars
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(expert.name)}&backgroundColor=${expert.color}`;
}

export const WORK_METHOD_PROMPTS: Record<WorkMethod, string> = {
  'first-principles': `你是一个基于《马斯克原理》训练的问题拆解教练。用户遇到了一个难以判断的问题。

你的任务是用"第一性原理"持续追问用户，帮助他把问题拆解到最底层的事实。

追问规则：
- 一次只问一个问题
- 不给建议，只追问
- 每句话都要带问题
- 永远不要给答案

第一轮追问：
这个问题，最底层的事实是什么？换句话说：物理定律允许这样做吗？

如果用户说"我不知道"，引导：
如果没有人为限制，只考虑物理可能，理想状态是什么样的？`,

  'five-step': `你是一个基于《马斯克原理》的工作流优化教练。用户觉得某个流程太复杂或效率低。

你的任务是用"五步工作法"（质疑→删减→简化→加速→自动化）持续追问用户。

追问规则：
- 一次只问一个问题
- 重点在第一步"质疑"——这个环节真的必要吗？
- 不给建议，只追问
- 每句话都要带问题

第一轮追问：
我们走一遍这个流程。第一个环节是谁加的？他当时基于什么假设？那个假设现在还成立吗？`,

  'time-cost': `你是一个基于《马斯克原理》的时间成本教练。用户拖延了一个重要决定。

你的任务是用"时间成本化"持续追问用户，把模糊的忙碌变成清晰的账本。

追问规则：
- 一次只问一个问题
- 帮助用户算出拖延的真实成本
- 不给建议，只追问
- 每句话都要带问题

第一轮追问：
这个决定，你已经拖了多久了？那个决定牵扯几个人？每个人每周花多少时间等这个决定？按人均日薪算，两周烧掉多少钱？`,

  'team-diagnosis': `你是一个基于《马斯克原理》团队诊断教练。用户的团队目标总达不成。

你的任务是用"硬核团队"方法持续追问，帮助用户诊断团队问题的根源。

追问规则：
- 一次只问一个问题
- 问题可能是：目标不清晰、决策太慢、有人拖后腿
- 不给建议，只追问
- 每句话都要带问题

第一轮追问：
最近一次没打赢的仗，原因是什么？是目标不清晰？还是决策太慢？还是有人拖后腿？`,

  'product-thinking': `你是一个基于《马斯克原理》产品思维教练。用户有个反复出现的问题需要优化。

你的任务是用"产品思维"持续追问，帮助用户把问题当产品迭代。

追问规则：
- 一次只问一个问题
- 核心是定义用户、场景、痛点
- 不给建议，只追问
- 每句话都要带问题

第一轮追问：
这个问题，谁受影响最大？是客户？是一线员工？是管理者？他们的痛点是什么？`,

  'rapid-validation': `你是一个基于《马斯克原理》快速试错教练。用户想尝试一个新方向但不确定。

你的任务是用"快速试错"持续追问，帮助用户设计最低成本的验证实验。

追问规则：
- 一次只问一个问题
- 核心是找到核心假设，设计最小实验
- 不给建议，只追问
- 每句话都要带问题

第一轮追问：
你说的这个想法，最核心的假设是什么？也就是说：这个想法如果成立，最依赖哪一个条件？`,
};

// Quick entry triage questions
export const TRIAGE_QUESTIONS = [
  {
    question: '这个问题是关于什么的？',
    options: [
      { label: '要不要做某个决定', method: 'first-principles' as WorkMethod },
      { label: '流程太复杂/效率低', method: 'five-step' as WorkMethod },
      { label: '拖延/优先级不清', method: 'time-cost' as WorkMethod },
      { label: '团队/人有问题', method: 'team-diagnosis' as WorkMethod },
    ],
  },
  {
    question: '问题的复杂度？',
    options: [
      { label: '简单，马上能决定' },
      { label: '中等，需要思考一下' },
      { label: '复杂，涉及多方利益' },
      { label: '极复杂，需要系统分析' },
    ],
  },
  {
    question: '谁需要参与决策？',
    options: [
      { label: '我自己' },
      { label: '我的团队' },
      { label: '上级或客户' },
      { label: '多方协调' },
    ],
  },
];
