'use client';

import { useStore } from '@/store';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';

export default function TrackingPage() {
  const { plans, updatePlanStatus } = useStore();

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
              <span className="material-symbols-outlined text-primary">check_circle</span>
              执行追踪
            </h1>
          </div>
          <Link href="/plans" className="btn-secondary text-sm px-4 py-2">
            <span className="material-symbols-outlined mr-1">add</span>
            生成新计划
          </Link>
        </header>

        {plans.length === 0 ? (
          <div className="text-center glass rounded-xl p-12 mt-8">
            <span className="material-symbols-outlined text-6xl text-primary/50 mb-4 block">check_circle</span>
            <p className="text-on-surface-variant text-lg mb-2">还没有计划</p>
            <Link href="/plans" className="mt-4 inline-block text-primary hover:text-primary/80">
              去生成计划 →
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {plans.map((plan) => {
              const doneCount = plan.items.filter(i => i.status === 'done').length;
              const totalCount = plan.items.length;
              const progress = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

              return (
                <div key={plan.id} className="glass rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-on-surface flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">description</span>
                      {plan.title}
                    </h3>
                    <span className="text-sm text-on-surface-variant">
                      {doneCount}/{totalCount} 完成
                    </span>
                  </div>

                  {/* Progress Bar */}
                  {totalCount > 0 && (
                    <div className="mb-4">
                      <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {plan.items.length === 0 ? (
                      <p className="text-on-surface-variant text-sm">暂无执行项</p>
                    ) : (
                      plan.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-3 glass rounded-xl"
                        >
                          <button
                            onClick={() =>
                              updatePlanStatus(
                                plan.id,
                                item.id,
                                item.status === 'done' ? 'pending' : 'done'
                              )
                            }
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                              item.status === 'done'
                                ? 'bg-primary border-primary text-on-primary'
                                : 'border-outline hover:border-primary'
                            }`}
                          >
                            {item.status === 'done' && (
                              <span className="material-symbols-outlined text-sm">check</span>
                            )}
                          </button>
                          <span
                            className={`flex-1 ${
                              item.status === 'done'
                                ? 'line-through text-on-surface-variant'
                                : 'text-on-surface'
                            }`}
                          >
                            {item.content}
                          </span>
                        </div>
                      ))
                    )}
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