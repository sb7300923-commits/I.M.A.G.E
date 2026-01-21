
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { StorageService } from './store';
import { User } from './types';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Reflections from './pages/Reflections';
import { LogOut, Layout, Feather, ShieldCheck, Sparkles } from 'lucide-react';

const Navbar = ({ user, onLogout }: { user: User, onLogout: () => void }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-2xl border-t border-amber-100 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b shadow-2xl shadow-amber-900/5 transition-all duration-700">
      <div className="max-w-6xl mx-auto px-8 py-5 flex justify-between items-center">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="h-10 w-10 bg-stone-800 rounded-xl flex items-center justify-center text-amber-400 shadow-xl group-hover:scale-110 transition-transform">
            <Sparkles size={20} strokeWidth={1.5} />
          </div>
          <span className="hidden md:block text-2xl font-bold italic serif text-stone-800 tracking-tighter">I.M.A.G.E.</span>
        </Link>
        
        <div className="flex gap-2 md:gap-4 items-center">
          <Link to="/dashboard" className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${isActive('/dashboard') ? 'bg-amber-50 text-amber-600 shadow-inner' : 'text-stone-400 hover:text-amber-500 hover:bg-amber-50/30'}`}>
            <Layout size={18} strokeWidth={1.5} />
            <span className="hidden sm:inline">Movements</span>
          </Link>
          <Link to="/reflections" className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${isActive('/reflections') ? 'bg-amber-50 text-amber-600 shadow-inner' : 'text-stone-400 hover:text-amber-500 hover:bg-amber-50/30'}`}>
            <Feather size={18} strokeWidth={1.5} />
            <span className="hidden sm:inline">Reflections</span>
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${isActive('/admin') ? 'bg-stone-800 text-amber-400 shadow-xl' : 'text-stone-400 hover:text-stone-800 hover:bg-stone-50'}`}>
              <ShieldCheck size={18} strokeWidth={1.5} />
              <span className="hidden sm:inline">Sanctuary</span>
            </Link>
          )}
          <div className="w-px h-8 bg-amber-100/50 mx-2 hidden sm:block"></div>
          <button onClick={onLogout} className="flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] text-stone-300 hover:text-rose-500 hover:bg-rose-50 transition-all">
            <LogOut size={18} strokeWidth={1.5} />
            <span className="hidden sm:inline">Rest</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initApp = async () => {
      StorageService.initialize();
      // Wait a moment for aesthetic effect and to ensure session check is deliberate
      await new Promise(r => setTimeout(r, 1200));
      const currentUser = StorageService.getCurrentUser();
      setUser(currentUser);
      setLoading(false);
    };

    initApp();
  }, []);

  const handleLogin = (userData: User) => {
    StorageService.setCurrentUser(userData);
    setUser(userData);
  };

  const handleLogout = () => {
    StorageService.setCurrentUser(null);
    setUser(null);
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#fffdf5] relative overflow-hidden">
      <div className="sprinkle-bg"></div>
      <div className="absolute inset-0 gold-shimmer opacity-10"></div>
      <div className="space-y-8 flex flex-col items-center animate-in fade-in duration-1000">
        <div className="relative">
          <div className="absolute inset-0 bg-amber-200 blur-2xl opacity-20 animate-pulse"></div>
          <Sparkles className="text-amber-400 relative z-10 animate-bounce" size={80} strokeWidth={0.5} />
        </div>
        <div className="text-center space-y-3">
          <h2 className="serif italic text-stone-800 text-4xl tracking-tighter">I.M.A.G.E.</h2>
          <p className="serif italic text-stone-300 text-xl tracking-widest font-light">Sanctifying entry...</p>
        </div>
      </div>
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen pb-32 md:pt-28 md:pb-20 relative">
        {user && <Navbar user={user} onLogout={handleLogout} />}
        
        <main className="max-w-6xl mx-auto px-6 py-12">
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
            
            <Route path="/dashboard" element={
              user ? <Dashboard user={user} /> : <Navigate to="/login" />
            } />
            
            <Route path="/reflections" element={
              user ? <Reflections user={user} /> : <Navigate to="/login" />
            } />

            <Route path="/admin" element={
              user?.role === 'admin' ? <Admin /> : <Navigate to="/dashboard" />
            } />

            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </main>
        
        {user && (
           <footer className="max-w-xl mx-auto text-center py-20 opacity-30 select-none pointer-events-none">
             <div className="flex items-center justify-center gap-4 mb-4">
               <div className="h-px w-10 bg-amber-200"></div>
               <Sparkles className="text-amber-400" size={24} strokeWidth={0.5} />
               <div className="h-px w-10 bg-amber-200"></div>
             </div>
             <p className="text-[10px] uppercase font-bold tracking-[1em] text-stone-400">Honoring the journey</p>
           </footer>
        )}
      </div>
    </Router>
  );
}
