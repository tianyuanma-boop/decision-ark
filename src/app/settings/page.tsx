'use client';

import { useStore } from '@/store';
import Link from 'next/link';
import { WorkMethod } from '@/lib/types';
import Sidebar from '@/components/Sidebar';

export default function SettingsPage() {
  const { workMethods, toggleWorkMethod } = useStore();

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-16">
      <Sidebar />

      <main className="max-w-4xl mx-auto px-6 py-8">
        <header className="glass rounded-xl p-6 mb-8 flex items-center gap-4">
          <Link href="/" className="text-on-surface-variant hover:text-primary text-sm flex items-center gap-1">
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            首页
          </Link>
          <h1 className="text-xl font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">settings</span>
            设置
          </h1>
        </header>

        {/* Work Method Config */}
        <div className="glass rounded-xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-on-surface mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">psychology</span>
            工作法配置
          </h2>
          <p className="text-on-surface-variant text-sm mb-6">
            选择你在对话中希望启用的工作法。禁用的工作法不会在选择列表中显示。
          </p>
          <div className="space-y-3">
            {workMethods.map((method) => (
              <label
                key={method.id}
                className="flex items-center justify-between p-4 glass rounded-xl cursor-pointer hover:bg-primary/5 transition-all"
              >
                <div>
                  <div className="font-medium text-on-surface">{method.name}</div>
                  <div className="text-sm text-on-surface-variant">{method.description}</div>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={method.enabled}
                    onChange={() => toggleWorkMethod(method.id as WorkMethod)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container rounded-full peer peer-checked:bg-primary peer-focus:outline-none transition-colors" />
                  <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-on-surface rounded-full shadow transition-transform peer-checked:translate-x-5 peer-checked:bg-on-primary" />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* API Config */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-semibold text-on-surface mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">api</span>
            API 配置
          </h2>
          <p className="text-on-surface-variant text-sm">
            MiniMax API Key 已通过环境变量配置。如需更改，请修改项目根目录的{' '}
            <code className="bg-surface-container px-2 py-1 rounded text-primary">.env.local</code> 文件。
          </p>
        </div>
      </main>
    </div>
  );
}