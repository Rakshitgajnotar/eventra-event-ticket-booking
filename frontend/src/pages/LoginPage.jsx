import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Button } from '../components/ui/Button';

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTarget = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      toast.success('Welcome back!', `Signed in as ${loggedInUser.name}`);
      if (loggedInUser.role === 'admin' && redirectTarget === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-glass lg:grid-cols-12">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-50 via-white to-orange-50 border-r border-slate-200 p-10 lg:col-span-5 lg:flex">
          <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-orange-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-violet-400/20 blur-3xl" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-orange-500 shadow-sm">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-extrabold tracking-[0.14em] text-slate-900">
              EVENTRA
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="font-display text-3xl font-extrabold leading-tight text-slate-900">
              Your front-row pass to extraordinary nights.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Sign in to manage upcoming reservations, download booking references, or access
              Admin Studio analytics.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-slate-200 bg-white/90 p-4 space-y-2.5 shadow-sm backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
              Quick Demo Credentials
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('alex@eventra.io', 'User@123')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Fill Member Account
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@eventra.io', 'Admin@123')}
                className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 transition-colors"
              >
                Fill Admin Account
              </button>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 sm:p-10 lg:col-span-7 lg:p-12 bg-white"
        >
          <div className="max-w-md mx-auto space-y-6">
            <div>
              <h1 className="font-display text-3xl font-extrabold text-slate-900">Welcome back</h1>
              <p className="mt-2 text-sm text-slate-600">
                Sign in with your EVENTRA credentials to continue.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email Address</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 rounded-lg p-1 text-slate-400 hover:text-slate-700 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full mt-2" disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="lg:hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
                Demo Accounts
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('alex@eventra.io', 'User@123')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  Member Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@eventra.io', 'Admin@123')}
                  className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700"
                >
                  Admin Demo
                </button>
              </div>
            </div>

            <p className="text-center text-sm text-slate-600">
              New to EVENTRA?{' '}
              <Link
                to="/register"
                className="font-semibold text-violet-700 hover:text-orange-600 transition-colors"
              >
                Create a free account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
