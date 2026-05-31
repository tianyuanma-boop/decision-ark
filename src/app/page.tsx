'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { EXPERTS, getExpertAvatar } from '@/lib/methods';
import LoginModal from '@/components/LoginModal';
import Sidebar from '@/components/Sidebar';

const PANELS = [
  { id: 'dialogue', name: '对话', icon: 'forum', color: 'primary', path: '/dialogue' },
  { id: 'insights', name: '启发', icon: 'lightbulb', color: 'tertiary', path: '/insights' },
  { id: 'plans', name: '计划', icon: 'description', color: 'emerald-400', path: '/plans' },
  { id: 'tracking', name: '追踪', icon: 'check_circle', color: 'amber-400', path: '/tracking' },
];

export default function Home() {
  const router = useRouter();
  const [showLogin, setShowLogin] = useState(false);
  const [targetPage, setTargetPage] = useState('/dialogue');
  const [userProblem, setUserProblem] = useState('');
  const { insights, plans } = useStore();

  const [user, setUser] = useState<{ name: string; avatar: string; type: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleStartChat = () => {
    if (!user) {
      setTargetPage('/dialogue');
      setShowLogin(true);
      return;
    }
    router.push('/dialogue');
  };

  const handlePanelClick = (page: string) => {
    if (!user) {
      setTargetPage(page);
      setShowLogin(true);
      return;
    }
    router.push(page);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const insightsCount = insights.length;
  const plansCount = plans.length;
  const pendingItems = plans.reduce((acc, p) => acc + p.items.filter(i => i.status !== 'done').length, 0);
  const doneItems = plans.reduce((acc, p) => acc + p.items.filter(i => i.status === 'done').length, 0);
  const streak = 7;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-16 relative">
      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        targetPage={targetPage}
      />
      <Sidebar />

      {/* 顶部工具栏 - 5个面板快捷入口 */}
      <header className="glass mx-4 mt-4 md:mx-8 p-3 md:p-4 rounded-xl relative z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-sm">bolt</span>
            </div>
            <span className="text-on-surface font-bold hidden sm:block">决策方舟</span>
          </div>

          {/* 面板快捷工具栏 */}
          <div className="flex items-center gap-1 md:gap-2 overflow-x-auto">
            {PANELS.map((panel) => (
              <button
                key={panel.id}
                onClick={() => handlePanelClick(panel.path)}
                className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 glass rounded-lg hover:bg-surface-variant transition-colors whitespace-nowrap"
              >
                <span className={`material-symbols-outlined text-${panel.color} text-lg`}>{panel.icon}</span>
                <span className="text-on-surface text-sm">{panel.name}</span>
              </button>
            ))}
          </div>

          {/* 用户信息 */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{user.avatar}</span>
                  <span className="text-on-surface text-sm hidden sm:block">{user.name}</span>
                </div>
                <button onClick={handleLogout} className="text-on-surface-variant hover:text-primary text-xs">
                  退出
                </button>
              </>
            ) : (
              <button
                onClick={() => { setTargetPage('/dialogue'); setShowLogin(true); }}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                登录
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-4xl mx-auto px-4 md:px-8 pt-8 pb-12">
        {/* 标题 */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-on-surface mb-2">
            今天有什么问题困扰你？
          </h2>
          <p className="text-on-surface-variant">
            六大专家为你追问拆解，直到你清楚今天要做什么
          </p>
        </div>

        {/* 输入区 */}
        <div className="glass rounded-2xl p-3 mb-6">
          <div className="flex gap-3 flex-col sm:flex-row">
            <input
              type="text"
              value={userProblem}
              onChange={(e) => setUserProblem(e.target.value)}
              placeholder="输入你的问题，比如：我纠结要不要辞职..."
              className="input-field flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && userProblem.trim()) {
                  handleStartChat();
                }
              }}
            />
            <button
              onClick={handleStartChat}
              className="btn-primary px-6 py-3 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">send</span>
              开始
            </button>
          </div>
        </div>

        {/* 专家阵容 - 移到输入框下方 */}
        <div className="mb-8">
          <h3 className="text-on-surface text-sm font-medium mb-4 text-center">
            或选择专家开始
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-4">
            {EXPERTS.map((expert) => (
              <button
                key={expert.id}
                onClick={() => {
                  if (!user) {
                    setTargetPage(`/dialogue?method=${expert.id}`);
                    setShowLogin(true);
                  } else {
                    router.push(`/dialogue?method=${expert.id}`);
                  }
                }}
                className="flex flex-col items-center gap-1.5 p-3 md:p-4 glass rounded-xl hover:bg-surface-variant transition-all"
              >
                <img
                  src={getExpertAvatar(expert.id)}
                  alt={expert.name}
                  className="w-14 h-14 md:w-16 md:h-16 rounded-full"
                />
                <span className="text-on-surface text-xs md:text-sm font-medium">{expert.name}</span>
                <span className="text-on-surface-variant text-[10px] md:text-xs leading-tight text-center px-1">{expert.scene}</span>
                <span className="text-primary text-[10px] md:text-xs font-medium mt-0.5">{expert.distance}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 统计概览 */}
        {user && (
          <div className="grid grid-cols-4 gap-3 mb-8">
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-primary">{insightsCount}</div>
              <div className="text-on-surface-variant text-xs">启发</div>
            </div>
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-primary">{plansCount}</div>
              <div className="text-on-surface-variant text-xs">计划</div>
            </div>
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-tertiary">{streak}天</div>
              <div className="text-on-surface-variant text-xs">连续</div>
            </div>
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-emerald-400">{doneItems}</div>
              <div className="text-on-surface-variant text-xs">完成</div>
            </div>
          </div>
        )}

        {/* 功能说明 */}
        <div className="text-center">
          <p className="text-on-surface-variant text-sm">
            选择专家后，AI 将组织多位专家从不同角度联合追问
          </p>
        </div>
      </main>
    </div>
  );
}
