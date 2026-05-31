'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store';
import { EXPERTS, getExpert, getExpertAvatar } from '@/lib/methods';
import { WorkMethod, ChatMessage } from '@/lib/types';
import Sidebar from '@/components/Sidebar';

const METHOD_ICONS: Record<string, string> = {
  'first-principles': 'psychology',
  'five-step': 'linear_scale',
  'time-cost': 'schedule',
  'team-diagnosis': 'groups',
  'product-thinking': 'inventory_2',
  'rapid-validation': 'science',
};

function DialogueContent() {
  const searchParams = useSearchParams();
  const [selectedMethods, setSelectedMethods] = useState<WorkMethod[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showMethodPanel, setShowMethodPanel] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [showExpertDropdown, setShowExpertDropdown] = useState(false);
  const [expertSearch, setExpertSearch] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { workMethods, addInsight } = useStore();

  const enabledMethods = workMethods.filter((m) => m.enabled);

  // 初始化：从 URL 参数优先获取 method，否则默认全选
  // 注意：不要把 initialized 加入依赖数组，否则会导致无限循环
  useEffect(() => {
    if (initialized) return; // 已初始化过，直接跳过

    const method = searchParams.get('method') as WorkMethod;
    const problem = searchParams.get('problem');

    if (method && enabledMethods.some((m) => m.id === method)) {
      // URL 有 method 参数，优先使用
      setSelectedMethods([method]);
    } else if (enabledMethods.length > 0) {
      // 没有 URL 参数，才默认全选
      setSelectedMethods(enabledMethods.map((m) => m.id));
    }

    if (problem) {
      setInput(problem);
    }

    setInitialized(true);
  }, [searchParams, enabledMethods]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleMethod = (methodId: WorkMethod) => {
    setSelectedMethods((prev) => {
      if (prev.includes(methodId)) {
        if (prev.length === 1) return prev;
        return prev.filter((m) => m !== methodId);
      }
      return [...prev, methodId];
    });
  };

  const handleSend = async () => {
    if (!input.trim() || loading || selectedMethods.length === 0) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      method: selectedMethods[0],
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setShowExpertDropdown(false);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          methods: selectedMethods,
        }),
      });

      const data = await res.json();

      if (data.reply) {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.reply,
          method: selectedMethods[0],
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else if (data.error) {
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `抱歉，发生了错误：${data.error}`,
          method: selectedMethods[0],
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '网络错误，请检查连接后重试',
        method: selectedMethods[0],
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInsight = (content: string) => {
    addInsight(content, selectedMethods[0], messages[0]?.content);
    alert('已保存到启发记录！');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    const lastAtIndex = value.lastIndexOf('@');
    if (lastAtIndex !== -1 && lastAtIndex === value.length - 1) {
      setShowExpertDropdown(true);
      setExpertSearch('');
    } else if (showExpertDropdown) {
      const searchText = value.substring(lastAtIndex + 1);
      setExpertSearch(searchText);
      if (value[lastAtIndex - 1] === ' ' || lastAtIndex === 0) {
        if (/^[一-龥a-zA-Z0-9]*$/.test(searchText) || searchText === '') {
          setShowExpertDropdown(true);
        }
      }
    }
  };

  const handleSelectExpert = (expertId: string) => {
    const lastAtIndex = input.lastIndexOf('@');
    const newInput = input.substring(0, lastAtIndex) + '@' + getExpert(expertId).name + ' ';
    setInput(newInput);
    setShowExpertDropdown(false);
    setExpertSearch('');
    inputRef.current?.focus();
  };

  const handleKeyDownInput = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const filteredExperts = EXPERTS.filter((e) =>
    e.name.includes(expertSearch) || e.id.includes(expertSearch)
  );

  const selectedMethodNames = selectedMethods
    .map((m) => getExpert(m).name)
    .filter(Boolean)
    .join(' + ');

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-16">
      <Sidebar />

      {/* 左侧专家选择栏 */}
      <aside className={`${showMethodPanel ? 'w-72' : 'w-0'} transition-all duration-300 overflow-hidden glass-sidebar fixed left-16 top-0 h-full z-40 ${showMethodPanel ? '' : 'pointer-events-none'}`}>
        <div className="p-4 min-w-72">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">psychology</span>
              选择专家
            </h2>
            <button
              onClick={() => setShowMethodPanel(false)}
              className="text-on-surface-variant hover:text-primary p-2"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <p className="text-sm text-on-surface-variant mb-4">
            选择一个或多个专家共同参与追问
          </p>
          <div className="space-y-2">
            {EXPERTS.map((expert) => (
              <label
                key={expert.id}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                  selectedMethods.includes(expert.id as WorkMethod)
                    ? 'bg-primary/10 border border-primary/30'
                    : 'bg-surface-container hover:bg-surface-variant border border-transparent'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedMethods.includes(expert.id as WorkMethod)}
                  onChange={() => toggleMethod(expert.id as WorkMethod)}
                  className="mt-0.5 accent-primary"
                />
                <img
                  src={getExpertAvatar(expert.id)}
                  alt={expert.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <div className="font-medium text-on-surface text-sm">
                    {expert.name}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    {workMethods.find((m) => m.id === expert.id)?.description}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col">
        {/* 顶部导航 */}
        <header className="glass border-b border-outline-variant px-6 py-4 relative z-30">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              {!showMethodPanel && (
                <button
                  onClick={() => setShowMethodPanel(true)}
                  className="text-on-surface-variant hover:text-primary text-sm flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-lg">menu</span>
                  选择专家
                </button>
              )}
              <Link href="/" className="text-on-surface-variant hover:text-primary text-sm flex items-center gap-1">
                <span className="material-symbols-outlined text-lg">arrow_back</span>
                返回首页
              </Link>
              <h1 className="text-lg font-bold text-on-surface">
                决策对话
              </h1>
            </div>
            <Link href="/insights" className="text-primary hover:text-primary/80 text-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-lg">lightbulb</span>
              启发记录
            </Link>
          </div>
        </header>

        {/* 聊天区域 */}
        <div className="flex-1 max-w-3xl mx-auto w-full px-6 py-4 flex flex-col">
          <div className="glass rounded-xl overflow-hidden flex flex-col flex-1">
            {/* 消息列表 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.length === 0 && (
                <div className="text-center text-on-surface-variant">
                  {/* 商业风格装饰图片 - 灌满整个容器宽度 */}
                  <div className="relative w-full h-48 overflow-hidden">
                    <img
                      src="/dialogue-hero-v3.png"
                      alt="思维灵感"
                      className="w-full h-full object-cover"
                    />
                    {/* 图片底部渐变融入背景 */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-surface/30 to-surface" />
                  </div>

                  <div className="relative z-10 px-4">
                    <p className="text-lg mb-2">描述你的问题，专家团会帮你拆解</p>
                    <p className="text-sm text-primary">
                      当前咨询团：{selectedMethods.length === 1 ? getExpert(selectedMethods[0]).name : '全体专家'}
                    </p>
                  </div>
                </div>
              )}

              {messages.map((msg) => {
                const expert = getExpert(msg.method || 'first-principles');
                return (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface border border-outline-variant'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-outline-variant">
                          <img
                            src={getExpertAvatar(expert.id)}
                            alt={expert.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <span className="font-medium text-on-surface text-sm">
                              {expert.name}
                            </span>
                            <p className="text-xs text-on-surface-variant">专家团队</p>
                          </div>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => handleSaveInsight(msg.content)}
                          className="mt-2 text-xs text-primary hover:text-primary/80 flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">push_pin</span>
                          保存到启发记录
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex justify-start">
                  <div className="glass rounded-xl px-4 py-3">
                    <p className="text-on-surface-variant flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                      思考中...
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* 输入区域 */}
            <div className="border-t border-outline-variant p-4">
              {selectedMethods.length === 0 ? (
                <div className="text-center py-3 text-on-surface-variant">
                  <button
                    onClick={() => setShowMethodPanel(true)}
                    className="text-primary hover:text-primary/80"
                  >
                    请先选择一个专家
                  </button>
                </div>
              ) : (
                <>
                  {/* 专家下拉框 */}
                  {showExpertDropdown && (
                    <div className="mb-2 p-3 glass rounded-xl border border-outline-variant">
                      <p className="text-xs text-on-surface-variant mb-2">快速选择专家：</p>
                      <div className="flex flex-wrap gap-2">
                        {filteredExperts.map((expert) => (
                          <button
                            key={expert.id}
                            onClick={() => handleSelectExpert(expert.id)}
                            className="flex items-center gap-2 px-3 py-1.5 glass rounded-full border border-outline-variant hover:border-primary/30 transition-all"
                          >
                            <img
                              src={getExpertAvatar(expert.id)}
                              alt={expert.name}
                              className="w-6 h-6 rounded-full"
                            />
                            <span className="text-sm text-on-surface">{expert.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <textarea
                        ref={inputRef}
                        className="textarea-field"
                        placeholder="输入你的回答..."
                        value={input}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDownInput}
                        rows={2}
                        disabled={loading}
                      />
                    </div>
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() || loading}
                      className="btn-primary px-6 py-3 flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined">send</span>
                      发送
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-on-surface-variant">按 Enter 发送，Shift+Enter 换行</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedMethods.map((m) => {
                        const expert = getExpert(m);
                        return (
                          <span
                            key={m}
                            className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-xs">{METHOD_ICONS[m]}</span>
                            {expert.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DialoguePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-on-surface-variant flex items-center gap-2">
          <span className="material-symbols-outlined animate-spin">progress_activity</span>
          加载中...
        </p>
      </div>
    }>
      <DialogueContent />
    </Suspense>
  );
}