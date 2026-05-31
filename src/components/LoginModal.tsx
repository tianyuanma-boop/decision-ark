'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetPage?: string;
}

type LoginTab = 'email' | 'phone' | 'guest';

export default function LoginModal({ isOpen, onClose, targetPage }: LoginModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LoginTab>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setEmail('');
      setPhone('');
      setCode('');
      setCodeSent(false);
    }
  }, [isOpen]);

  const handleSendCode = () => {
    if (!phone || phone.length !== 11) {
      setError('请输入正确的手机号');
      return;
    }
    setCodeSent(true);
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const handleEmailLogin = () => {
    if (!email || !email.includes('@')) {
      setError('请输入正确的邮箱');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem('user', JSON.stringify({
        type: 'email',
        email,
        name: email.split('@')[0],
        avatar: '📧',
      }));
      setLoading(false);
      onClose();
      if (targetPage) {
        router.push(targetPage);
      }
    }, 1000);
  };

  const handlePhoneLogin = () => {
    if (!code || code.length !== 6) {
      setError('请输入6位验证码');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem('user', JSON.stringify({
        type: 'phone',
        phone,
        name: phone.slice(-4),
        avatar: '📱',
      }));
      setLoading(false);
      onClose();
      if (targetPage) {
        router.push(targetPage);
      }
    }, 1000);
  };

  const handleGuestLogin = () => {
    localStorage.setItem('user', JSON.stringify({
      type: 'guest',
      name: '游客',
      avatar: '👤',
    }));
    onClose();
    if (targetPage) {
      router.push(targetPage);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* 弹窗 */}
      <div className="relative glass rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* 头部 */}
        <div className="bg-gradient-to-r from-primary/20 to-tertiary/20 px-6 py-5 border-b border-outline-variant">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-on-surface">欢迎来到决策方舟</h2>
              <p className="text-on-surface-variant text-sm">登录后开启你的决策之旅</p>
            </div>
            <button
              onClick={onClose}
              className="text-on-surface-variant hover:text-primary p-2"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* 标签页切换 */}
        <div className="flex border-b border-outline-variant">
          {[
            { id: 'email', label: '邮箱登录' },
            { id: 'phone', label: '手机登录' },
            { id: 'guest', label: '游客模式' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as LoginTab)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 内容 */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-error/10 text-error text-sm rounded-lg border border-error/20">
              {error}
            </div>
          )}

          {activeTab === 'email' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">
                  邮箱地址
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="input-field"
                />
              </div>
              <button
                onClick={handleEmailLogin}
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                    登录中...
                  </span>
                ) : '登录'}
              </button>
            </div>
          )}

          {activeTab === 'phone' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">
                  手机号
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="13800138000"
                  maxLength={11}
                  className="input-field"
                />
              </div>
              {codeSent && (
                <div>
                  <label className="block text-sm font-medium text-on-surface mb-1">
                    验证码
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      maxLength={6}
                      className="input-field"
                    />
                    <button
                      onClick={handleSendCode}
                      disabled={countdown > 0}
                      className="btn-secondary px-4"
                    >
                      {countdown > 0 ? `${countdown}s` : '重新获取'}
                    </button>
                  </div>
                </div>
              )}
              <button
                onClick={codeSent ? handlePhoneLogin : handleSendCode}
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                    登录中...
                  </span>
                ) : codeSent ? '登录' : '获取验证码'}
              </button>
            </div>
          )}

          {activeTab === 'guest' && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-3xl mx-auto">
                👤
              </div>
              <p className="text-on-surface-variant">
                游客模式可以体验核心功能<br />
                数据将保存在本地
              </p>
              <button
                onClick={handleGuestLogin}
                className="btn-primary w-full"
              >
                开始体验
              </button>
            </div>
          )}
        </div>

        {/* 页脚 */}
        <div className="px-6 py-4 glass border-t border-outline-variant">
          <p className="text-xs text-on-surface-variant text-center">
            登录即表示同意
            <a href="#" className="text-primary hover:underline">《用户协议》</a>
            和
            <a href="#" className="text-primary hover:underline">《隐私政策》</a>
          </p>
        </div>
      </div>
    </div>
  );
}