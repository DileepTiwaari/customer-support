import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, Sparkles, UserRound } from 'lucide-react';
import { login, signup } from '../services/api';

export function Login({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isSignup = mode === 'signup';

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = isSignup ? await signup(name, email, password) : await login(email, password);
      onLogin(data.user);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(detail || (isSignup ? 'Sign up failed. Please check your details.' : 'Login failed. Please check your email and password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <motion.form
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="glass w-full max-w-md rounded-lg p-6"
      >
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-cyan/15 text-cyan">
            <Sparkles size={24} />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-white">Auralis Support AI</h1>
            <p className="text-sm text-white/55">{isSignup ? 'Create your support workspace account' : 'Sign in to your support workspace'}</p>
          </div>
        </div>
        <div className="mb-5 grid grid-cols-2 rounded-lg border border-white/10 bg-white/5 p-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-md px-3 py-2 transition ${!isSignup ? 'bg-cyan text-ink' : 'text-white/60 hover:text-white'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`rounded-md px-3 py-2 transition ${isSignup ? 'bg-cyan text-ink' : 'text-white/60 hover:text-white'}`}
          >
            Sign Up
          </button>
        </div>
        {isSignup && (
          <label className="mb-4 block">
            <span className="mb-2 block text-sm text-white/65">Name</span>
            <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3">
              <UserRound size={18} className="text-white/40" />
              <input className="w-full bg-transparent py-3 outline-none" value={name} onChange={(e) => setName(e.target.value)} required />
            </span>
          </label>
        )}
        <label className="mb-4 block">
          <span className="mb-2 block text-sm text-white/65">Email</span>
          <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3">
            <Mail size={18} className="text-white/40" />
            <input className="w-full bg-transparent py-3 outline-none" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </span>
        </label>
        <label className="mb-5 block">
          <span className="mb-2 block text-sm text-white/65">Password</span>
          <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3">
            <Lock size={18} className="text-white/40" />
            <input className="w-full bg-transparent py-3 outline-none" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
          </span>
        </label>
        {error && <p className="mb-4 rounded-md border border-coral/25 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-cyan px-4 py-3 font-semibold text-ink transition hover:bg-cyan/90 disabled:opacity-60">
          {loading ? 'Connecting...' : isSignup ? 'Create Account' : 'Enter Dashboard'}
        </button>
      </motion.form>
    </main>
  );
}
