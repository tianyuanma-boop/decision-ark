'use client';

import { useStore } from '@/store';
import Link from 'next/link';
import { WORK_METHODS } from '@/lib/methods';
import Sidebar from '@/components/Sidebar';

export default function InsightsPage() {
  const { insights, removeInsight } = useStore();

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
              <span className="material-symbols-outlined text-primary">lightbulb</span>
              启发记录
            </h1>
          </div>
          <Link href="/dialogue" className="btn-primary text-sm px-4 py-2">
            去对话
          </Link>
        </header>

        {insights.length === 0 ? (
          <div className="text-center glass rounded-xl p-12 mt-8">
            <span className="material-symbols-outlined text-6xl text-primary/50 mb-4 block">lightbulb</span>
            <p className="text-on-surface-variant text-lg mb-2">还没有启发记录</p>
            <p className="text-sm text-on-surface-variant">在对话过程中保存启发点</p>
            <Link
              href="/dialogue"
              className="mt-4 inline-block text-primary hover:text-primary/80"
            >
              去对话 →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => {
              const method = WORK_METHODS.find((m) => m.id === insight.method);
              return (
                <div
                  key={insight.id}
                  className="glass methodology-card"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="lv-badge">{method?.name}</span>
                        <span className="text-xs text-on-surface-variant">
                          {new Date(insight.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                      <p className="text-on-surface whitespace-pre-wrap leading-relaxed">
                        {insight.content}
                      </p>
                      {insight.relatedQuestion && (
                        <p className="text-sm text-on-surface-variant mt-3 pt-3 border-t border-outline-variant">
                          相关问题：{insight.relatedQuestion}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeInsight(insight.id)}
                      className="text-on-surface-variant hover:text-error ml-4 p-2"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}