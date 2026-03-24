import { auth, loginWithGoogle, logout } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { LogIn, LogOut, User } from 'lucide-react';

export function Auth() {
  const [user, loading] = useAuthState(auth);

  if (loading) return <div className="animate-pulse h-10 w-10 bg-gray-100 rounded-full" />;

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 p-1.5 pr-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all group">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || ''} className="w-9 h-9 rounded-xl shadow-sm border border-white/10" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <User className="w-4 h-4 text-gray-400" />
            </div>
          )}
          <div className="flex flex-col hidden sm:flex">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-red-500 leading-none mb-1">Authenticated</span>
            <span className="text-xs font-black text-white truncate max-w-[120px] tracking-tight">{user.displayName}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="p-3.5 text-gray-500 hover:text-red-500 hover:bg-white/5 rounded-2xl transition-all active:scale-95"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return null; // Login handled by LoginPage
}
