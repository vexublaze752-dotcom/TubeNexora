import { useState } from 'react';
import { loginWithGoogle, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, auth } from '../firebase';
import { Youtube, LogIn, Sparkles, ShieldCheck, Zap, BarChart3, AlertCircle, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await loginWithGoogle();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        // User closed the popup, no need to log as error or show alert
        console.log('Login cancelled by user');
        return;
      }
      
      console.error('Login error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Google Sign-In is not enabled. Please enable it in the Firebase Console.');
      } else {
        setError(err.message || 'An error occurred during sign in.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isSignUp && !name)) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      if (isAdminLogin) {
        // Admin login logic - just standard email/password but we check if it matches admin@tubenexora.com
        if (email !== 'admin@tubenexora.com') {
          setError('Invalid admin credentials.');
          setIsLoading(false);
          return;
        }
        await signInWithEmailAndPassword(auth, email, password);
      } else if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      let message = 'An error occurred.';
      if (err.code === 'auth/user-not-found') message = 'No account found with this email.';
      else if (err.code === 'auth/wrong-password') message = 'Incorrect password.';
      else if (err.code === 'auth/email-already-in-use') message = 'Email already in use.';
      else if (err.code === 'auth/weak-password') message = 'Password should be at least 6 characters.';
      else if (err.code === 'auth/operation-not-allowed') message = 'Email/Password auth is not enabled. Please enable it in the Firebase Console.';
      else message = err.message;
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col relative overflow-hidden">
      {/* Navigation for Login Page */}
      <nav className="w-full z-50 border-b border-white/5">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight uppercase">TubeNexora</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
            <button onClick={() => setError('Documentation is coming soon!')} className="hover:text-white transition-colors">Docs</button>
            <button onClick={() => setError('Pricing plans are coming soon!')} className="hover:text-white transition-colors">Pricing</button>
            <button onClick={() => setError('Support is available after login.')} className="hover:text-white transition-colors">Support</button>
          </div>
        </div>
      </nav>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-red-600/20 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-red-900/10 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md z-10 space-y-8"
      >
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-600 rounded-3xl shadow-2xl shadow-red-600/20 rotate-12 mb-4">
            <Youtube className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase leading-none">
            Tube<span className="text-red-600">Nexora</span>
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            The ultimate AI-powered YouTube optimization engine.
          </p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-bold tracking-tight">
              {isAdminLogin ? 'Admin Access' : isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-gray-400 text-sm">
              {isAdminLogin ? 'Enter your secret credentials.' : isSignUp ? 'Join TubeNexora and start optimizing.' : 'Sign in to access your dashboard and optimize your content.'}
            </p>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center gap-3 text-red-500 text-sm font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-3">
              {isSignUp && (
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:border-red-600 transition-all"
                  />
                </div>
              )}
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:border-red-600 transition-all"
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:border-red-600 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all active:scale-[0.98] shadow-lg shadow-red-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <ArrowRight className="w-5 h-5" />
              )}
              {isLoading ? (isSignUp ? 'Creating Account...' : isAdminLogin ? 'Authenticating...' : 'Signing in...') : (isSignUp ? 'Create Account' : isAdminLogin ? 'Access Panel' : 'Sign In')}
            </button>
          </form>

          {!isAdminLogin && (
            <>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-widest">
                  <span className="bg-[#151515] px-4 text-gray-500 font-bold">Or continue with</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-bold hover:bg-white/10 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  <Youtube className="w-5 h-5 text-red-600" />
                  Sign in with Google
                </button>
                
                <p className="text-center text-sm text-gray-400">
                  {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-red-500 font-bold hover:underline"
                  >
                    {isSignUp ? 'Sign In' : 'Create One'}
                  </button>
                </p>
              </div>
            </>
          )}

          {isAdminLogin && (
            <button
              onClick={() => setIsAdminLogin(false)}
              className="w-full text-center text-sm text-gray-500 hover:text-white transition-colors"
            >
              Back to User Login
            </button>
          )}

          <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4">
            <div className="text-center space-y-1">
              <Zap className="w-5 h-5 text-red-500 mx-auto" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Fast</p>
            </div>
            <div className="text-center space-y-1">
              <ShieldCheck className="w-5 h-5 text-red-500 mx-auto" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Secure</p>
            </div>
            <div className="text-center space-y-1">
              <BarChart3 className="w-5 h-5 text-red-500 mx-auto" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Smart</p>
            </div>
          </div>
        </div>

        <p className="text-center text-gray-500 text-xs font-medium uppercase tracking-widest">
          By continuing, you agree to our Terms of Service
        </p>

        {!isAdminLogin && !isSignUp && (
          <button 
            onClick={() => setIsAdminLogin(true)}
            className="w-full text-center text-[10px] text-gray-800 hover:text-gray-600 transition-colors uppercase tracking-[0.2em] font-bold"
          >
            Admin Access
          </button>
        )}
      </motion.div>
      </div>
    </div>
  );
}
