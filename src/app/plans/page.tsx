'use client';

import { useState } from 'react';
import { useStore } from '@/store';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';

export default function PlansPage() {
  const { plans, insights, addPlan } = useStore();
  const [selectedInsights, setSelectedInsights] = useState<string[]>([]);
  const [title, setTitle] = useState('');

  const handleCreatePlan = () => {
    if (!title.trim() || selectedInsights.length === 0) return;
    addPlan(title, selectedInsights);
    setTitle('');
    setSelectedInsights([]);
  };

  const toggleInsight = (id: string) => {
    setSelectedInsights((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-16">
      <Sidebar />

      <main className="max-w-4xl mx-auto px-6 py-8">
        <header className="glass rounded-xl p-6 mb-8 flex items-center justify-between relative z-20">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-on-surface-variant hover:text-primary text-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-lg">arrow_back</span>
              首页
            </Link>
            <h1 className="text-xl font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">description</span>
              计划生成
            </h1>
          </div>
          <Link href="/tracking" className="btn-secondary text-sm px-4 py-2">
            执行追踪
          </Link>
        </header>

        {/* Create Plan Section */}
        <div className="glass rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">add_circle</span>
            从启发生成计划
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              className="input-field"
              placeholder="计划名称..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div>
              <p className="text-sm text-on-surface-variant mb-2">选择关联的启发：</p>
              <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-hide">
                {insights.length === 0 ? (
                  <p className="text-on-surface-variant text-sm">暂无启发记录</p>
                ) : (
                  insights.map((insight) => (
                    <label
                      key={insight.id}
                      className="flex items-start gap-3 p-3 glass rounded-xl hover:bg-primary/5 cursor-pointer transition-all"
                    >
                      <input
                        type="checkbox"
                        checked={selectedInsights.includes(insight.id)}
                        onChange={() => toggleInsight(insight.id)}
                        className="mt-1 accent-primary"
                      />
                      <span className="text-sm text-on-surface flex-1">
                        {insight.content}
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>
            <button
              onClick={handleCreatePlan}
              disabled={!title.trim() || selectedInsights.length === 0}
              className="btn-primary w-full"
            >
              <span className="material-symbols-outlined mr-2">bolt</span>
              生成计划
            </button>
          </div>
        </div>

        {/* Existing Plans */}
        <div>
          <h2 className="text-lg font-semibold text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">list</span>
            已有计划
          </h2>
          {plans.length === 0 ? (
            <div className="text-center glass rounded-xl p-12">
              <span className="material-symbols-outlined text-5xl text-primary/50 mb-4 block">description</span>
              <p className="text-on-surface-variant">暂无计划</p>
            </div>
          ) : (
            <div className="space-y-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="glass methodology-card flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-medium text-on-surface mb-1">{plan.title}</h3>
                    <span className="text-xs text-on-surface-variant">
                      {new Date(plan.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <Link
                    href={`/tracking?plan=${plan.id}`}
                    className="btn-secondary text-sm px-4 py-2"
                  >
                    查看执行 →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}