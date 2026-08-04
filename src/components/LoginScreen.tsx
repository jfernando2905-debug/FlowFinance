import React, { useState } from 'react';
import { Wallet, ArrowRight, ShieldCheck, Mail, Lock, User, Info, CheckCircle2 } from 'lucide-react';
import { signInWithEmail, registerWithEmail, signInGuestFirebase, signInWithGoogleRedirect } from '../lib/firebase';

interface LoginScreenProps {
  onSignInGoogle: () => Promise<void>;
  onContinueAsGuest?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSignInGoogle,
  onContinueAsGuest
}) => {
  const [authMode, setAuthMode] = useState<'google' | 'email' | 'register'>('google');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Email form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleGoogleAuth = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      setSuccessMsg(null);
      await onSignInGoogle();
    } catch (err: any) {
      console.error("Google Auth error:", err);
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/popup-blocked' || err?.code === 'auth/cancelled-popup-request') {
        try {
          setErrorMsg('Redirecionando para login seguro do Google...');
          await signInWithGoogleRedirect();
          return;
        } catch (redirectErr: any) {
          err = redirectErr;
        }
      }

      const currentDomain = window.location.hostname;
      if (err?.code === 'auth/unauthorized-domain') {
        setErrorMsg(`Domínio '${currentDomain}' não está na lista de Domínios Autorizados no Firebase. Adicione '${currentDomain}' e 'flowfinances.vercel.app' em Firebase Console > Authentication > Settings > Authorized domains.`);
      } else if (err?.code === 'auth/operation-not-allowed') {
        setErrorMsg('O login do Google não está ativado. Vá até o Firebase Console > Authentication > Sign-in method e ative o provedor "Google".');
      } else {
        setErrorMsg(`Erro de login (${err?.code || 'desconhecido'}). Você pode entrar imediatamente pelo botão "Entrar no App sem Firebase" abaixo.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Por favor, preencha o e-mail e a senha.');
      return;
    }
    try {
      setIsLoading(true);
      setErrorMsg(null);
      setSuccessMsg(null);

      if (authMode === 'register') {
        if (!displayName) {
          setErrorMsg('Por favor, informe seu nome.');
          setIsLoading(false);
          return;
        }
        await registerWithEmail(email, password, displayName);
        setSuccessMsg('Conta criada com sucesso!');
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err: any) {
      console.error("Email auth error:", err);
      if (err?.code === 'auth/operation-not-allowed') {
        // Fallback: Save local profile and enter guest/local mode so user is never blocked!
        const userObj = {
          email,
          displayName: displayName || email.split('@')[0] || 'Usuário Local',
          isLocal: true
        };
        localStorage.setItem('flowfinance_local_user', JSON.stringify(userObj));
        if (onContinueAsGuest) {
          onContinueAsGuest();
          return;
        }
        setErrorMsg('O provedor de E-mail/Senha está desativado no Firebase Console. Ative em Authentication > Sign-in method.');
      } else if (err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        setErrorMsg('E-mail ou senha incorretos.');
      } else if (err?.code === 'auth/email-already-in-use') {
        setErrorMsg('Este e-mail já está em uso.');
      } else if (err?.code === 'auth/weak-password') {
        setErrorMsg('A senha deve ter pelo menos 6 caracteres.');
      } else {
        // Offer instant entry as local user on error
        const userObj = {
          email,
          displayName: displayName || email.split('@')[0] || 'Usuário Local',
          isLocal: true
        };
        localStorage.setItem('flowfinance_local_user', JSON.stringify(userObj));
        setErrorMsg(`Não foi possível autenticar via Firebase (${err?.code || err?.message}). Clique abaixo para entrar no modo local com esta conta.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestFirebase = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      await signInGuestFirebase();
    } catch (err: any) {
      console.error("Guest login error:", err);
      if (onContinueAsGuest) {
        onContinueAsGuest();
      } else {
        setErrorMsg('Erro ao entrar no modo convidado.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden selection:bg-indigo-500 selection:text-white">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Centered Container */}
      <div className="max-w-md w-full mx-auto space-y-6 relative z-10 text-center">
        {/* App Name & Header */}
        <div className="space-y-3">
          <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 p-0.5 shadow-xl shadow-indigo-500/20 mx-auto">
            <div className="w-full h-full bg-[#09090b] rounded-[22px] flex items-center justify-center">
              <Wallet className="w-7 h-7 text-indigo-400" />
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
              FlowFinance
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 uppercase tracking-widest">
                PRO
              </span>
            </h1>
            <p className="text-slate-400 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
              Gestão financeira pessoal simples, inteligente e sincronizada em tempo real na nuvem.
            </p>
          </div>
        </div>

        {/* Clean Login Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#121215] border border-slate-800 shadow-2xl shadow-black/60 backdrop-blur-xl space-y-5 text-left">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs leading-relaxed font-medium space-y-3">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="flex-1">{errorMsg}</span>
              </div>

              {onContinueAsGuest && (
                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  className="w-full py-2.5 px-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>🚀 Entrar no App sem Firebase (Acesso Imediato)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              <details className="text-[11px] text-slate-400 border-t border-rose-500/20 pt-2 cursor-pointer">
                <summary className="font-semibold text-indigo-400 hover:underline">
                  💡 Passo a passo para ativar no Firebase Console:
                </summary>
                <ol className="list-decimal list-inside space-y-1.5 mt-2 text-slate-300">
                  <li>Acesse <b className="text-white">console.firebase.google.com</b> &gt; selecione o projeto <b className="text-white">flowfinance-174c7</b>.</li>
                  <li>Vá em <b className="text-white">Authentication</b> &gt; aba <b className="text-white">Sign-in method</b>:
                    <ul className="list-disc list-inside ml-3 mt-0.5 text-slate-400">
                      <li>Clique em <b>Google</b> &gt; marque <b>Ativar</b> &gt; Salvar.</li>
                      <li>Clique em <b>E-mail/Senha</b> &gt; marque <b>Ativar</b> &gt; Salvar.</li>
                    </ul>
                  </li>
                  <li>Na aba <b className="text-white">Settings</b> &gt; <b className="text-white">Authorized domains</b>, adicione estes domínios:
                    <ul className="list-disc list-inside ml-3 mt-0.5 text-slate-400 font-mono text-[10px]">
                      <li><code>{window.location.hostname}</code></li>
                      <li><code>flowfinances.vercel.app</code></li>
                      <li><code>ais-dev-ryvwhdigpzzprou4tlpuoy-338619652103.us-east1.run.app</code></li>
                      <li><code>ais-pre-ryvwhdigpzzprou4tlpuoy-338619652103.us-east1.run.app</code></li>
                    </ul>
                  </li>
                </ol>
              </details>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs leading-relaxed font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Login Options Selector */}
          <div className="grid grid-cols-2 p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setAuthMode('google'); setErrorMsg(null); }}
              className={`py-2 rounded-lg transition-all text-center ${authMode === 'google' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('email'); setErrorMsg(null); }}
              className={`py-2 rounded-lg transition-all text-center ${authMode !== 'google' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              E-mail / Senha
            </button>
          </div>

          {authMode === 'google' ? (
            <div className="space-y-3 pt-2">
              {/* Google Login Button */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-lg shadow-white/5 disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>{isLoading ? 'Conectando...' : 'Entrar com o Google'}</span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform ml-auto" />
              </button>

              {/* Guest / Local Option */}
              {onContinueAsGuest && (
                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 font-semibold text-xs border border-indigo-500/30 flex items-center justify-center transition-all cursor-pointer gap-2"
                >
                  <ArrowRight className="w-4 h-4 text-indigo-400" />
                  <span>Entrar sem login (Acesso Imediato)</span>
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-3 pt-1">
              {authMode === 'register' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Seu Nome</label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Ex: João Silva"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    placeholder="seuemail@exemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/20 disabled:opacity-60"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>{authMode === 'register' ? 'Criar Conta' : 'Entrar na Conta'}</span>
                )}
              </button>

              <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400">
                {authMode === 'email' ? (
                  <button
                    type="button"
                    onClick={() => { setAuthMode('register'); setErrorMsg(null); }}
                    className="text-indigo-400 hover:underline font-semibold"
                  >
                    Não tem uma conta? Cadastre-se
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setAuthMode('email'); setErrorMsg(null); }}
                    className="text-indigo-400 hover:underline font-semibold"
                  >
                    Já tem uma conta? Fazer login
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleGuestFirebase}
                  className="hover:underline text-slate-400"
                >
                  Entrar como convidado
                </button>
              </div>
            </form>
          )}

          <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 border-t border-slate-800/80">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Autenticação rápida e segura via Firebase</span>
          </div>
        </div>
      </div>
    </div>
  );
};


