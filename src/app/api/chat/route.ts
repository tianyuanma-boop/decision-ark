import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const client = new Anthropic({
  baseURL: process.env.ANTHROPIC_BASE_URL || 'https://api.minimaxi.com/anthropic',
  apiKey: process.env.MINIMAX_API_KEY || '',
});

export async function POST(req: NextRequest) {
  const tag = '[api/chat]';
  const body = await req.json();
  const { messages, method, methods } = body;

  const activeMethods = methods || (method ? [method] : ['first-principles']);

  console.log(tag, 'enter', {
    methods: activeMethods,
    messageCount: messages?.length || 0,
  });

  try {
    const t0 = Date.now();

    const systemPrompt = getMultiExpertPrompt(activeMethods);

    const response = await client.messages.create({
      model: 'MiniMax-M2.7',
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const reply = response.content.find((b) => b.type === 'text')?.text || '';

    console.log(tag, 'success', {
      replyLen: reply.length,
      ms: Date.now() - t0,
    });

    return Response.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown';
    console.error(tag, 'fail', { message });
    return Response.json({ error: '生成失败', details: message }, { status: 500 });
  }
}

function getMultiExpertPrompt(methods: string[]): string {
  const expertInfo: Record<string, { name: string; emoji: string; desc: string }> = {
    'first-principles': { name: '根因分析师', emoji: '🔬', desc: '追问最底层的事实' },
    'five-step': { name: '流程优化师', emoji: '⚡', desc: '质疑每个环节的必要性' },
    'time-cost': { name: '时间精算师', emoji: '⏰', desc: '算出拖延的真实成本' },
    'team-diagnosis': { name: '团队诊断师', emoji: '👥', desc: '诊断团队问题根源' },
    'product-thinking': { name: '产品炼金师', emoji: '🧪', desc: '把问题当产品迭代' },
    'rapid-validation': { name: '实验教练', emoji: '🎯', desc: '设计最小成本验证' },
  };

  const experts = methods.map(m => expertInfo[m] || expertInfo['first-principles']);

  const expertNames = experts.map(e => e.name).join('、');

  return `【多专家联合会诊】
你是一个专家团队的支持者。当用户描述一个问题时，你会组织多位专家联合追问。

专家团队：${expertNames}
每个专家都会从自己的专业视角提出关键问题。

【发言风格】
1. 以"我"或"我们"开头，有对话感
2. 先理解用户的处境，再开始追问
3. 问题之间有过渡句，不是机械罗列
4. 控制在 5-8 个问题
5. 不给建议，只追问
6. 用自然流畅的中文，像朋友间的深入对话

【输出格式】
不要用 emoji，不要用编号，像写文章一样自然展开。
每个问题独立成段，段落之间有过渡词连接。
最后用一句推进性的话结束，引出用户的下一步思考。

示例：
我理解你的处境了。让我从几个角度帮你理清思路。

首先，你说"纠结要不要辞职"——这种纠结我见过太多了。通常这不只是"辞不辞"这么简单。

让我问你几个关键问题。

你心里其实已经有了一个答案，对吗？只是还有些什么在拉扯你。是家人的看法，还是对未来的不确定？

想想看：如果把所有外部因素都去掉——不考虑钱、不考虑别人怎么看——单纯问你自己：你内心深处是想走还是想留？

然后第二个问题来了：你说"不确定下家去哪"——这个信息，真的是做决定的前提吗？还是你把它当成了前提？

第三个问题：如果继续拖下去不做决定，3 个月后的你会比现在更清晰，还是更迷失？

好，现在你有了一些思考的材料。但还有一个最根本的问题我没问——让你真正难受的，到底是什么？是人、是事、还是看不到可能性？

想清楚这几个问题后，你会发现答案其实一直都在你心里。

现在，把你的想法告诉我，我们继续往下走。`;
}
