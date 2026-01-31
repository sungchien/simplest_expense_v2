
import React, { useState } from 'react';
import { AppView, User } from '../types';
import { auth } from '../services/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

interface LoginProps {
  onLogin: (user: User) => void;
  onNavigate: (view: AppView) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('請輸入電子郵件和密碼');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;
      onLogin({
        uid: fbUser.uid,
        email: fbUser.email || '',
      });
    } catch (err: any) {
      console.error("Login Error Details:", err.code, err.message);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('帳號或密碼不正確。如果您還沒有帳號，請先點擊下方按鈕進行註冊。');
      } else if (err.code === 'auth/too-many-requests') {
        setError('嘗試登入次數過多，帳號已被暫時鎖定。請稍後再試或重設密碼。');
      } else if (err.code === 'auth/network-request-failed') {
        setError('網路連線失敗，請檢查您的網路設定。');
      } else {
        setError('登入發生錯誤：' + (err.message || err.code));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-700">
      <div className="flex flex-col items-center pt-24 pb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-soft text-primary rounded-2xl mb-6 shadow-lg shadow-primary/10">
          <span className="material-symbols-outlined !text-4xl">account_balance_wallet</span>
        </div>
        <h1 className="text-text-main tracking-tight text-3xl font-bold leading-tight px-4 text-center">極簡化記帳系統</h1>
        <p className="text-text-muted text-base font-medium leading-normal pt-2 px-6 text-center italic">讓每筆消費都簡單透明</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-8">
        <div className="flex flex-col gap-2">
          <label className="text-text-main text-sm font-semibold ml-1">電子郵件</label>
          <input 
            type="email" 
            autoComplete="email"
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-input w-full rounded-2xl text-text-main border-border-light bg-white h-14 p-4 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:opacity-50" 
            placeholder="your@email.com" 
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-text-main text-sm font-semibold ml-1">密碼</label>
          <input 
            type="password" 
            autoComplete="current-password"
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-input w-full rounded-2xl text-text-main border-border-light bg-white h-14 p-4 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:opacity-50" 
            placeholder="••••••••" 
          />
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3 animate-in slide-in-from-top-2 duration-300">
            <span className="material-symbols-outlined text-red-500 text-[20px] mt-0.5">error_outline</span>
            <p className="text-red-700 text-xs font-bold leading-relaxed">{error}</p>
          </div>
        )}
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-2xl text-lg mt-4 shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>登入 <span className="material-symbols-outlined text-[22px]">login</span></>
          )}
        </button>
      </form>

      <div className="mt-auto pb-12 pt-10 text-center">
        <p className="text-text-main/70 text-base">
          還沒有帳號？
          <button 
            disabled={loading}
            onClick={() => onNavigate('REGISTER')}
            className="text-primary font-bold ml-2 hover:text-primary-dark transition-colors disabled:opacity-50 underline underline-offset-4"
          >
            立即註冊
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
