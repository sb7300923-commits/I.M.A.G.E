
import React, { useState, useEffect } from 'react';
import { User, Cohort } from '../types';
import { StorageService } from '../store';
import { Users, UserPlus, Settings, LayoutGrid, Calendar, X, Plus, UserCheck, ShieldCheck, ChevronDown } from 'lucide-react';

export default function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'cohorts'>('users');
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddCohort, setShowAddCohort] = useState(false);
  
  const [newUser, setNewUser] = useState({ firstName: '', lastName: '', email: '', role: 'user' as const });
  const [newCohort, setNewCohort] = useState({
    name: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setUsers(StorageService.getUsers());
    setCohorts(StorageService.getCohorts());
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const user: User = {
      userId: Math.random().toString(36).substr(2, 9),
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      emailVerified: true,
      cohortId: null,
      role: newUser.role,
      lastLoginAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    StorageService.addUser(user);
    setNewUser({ firstName: '', lastName: '', email: '', role: 'user' });
    setShowAddUser(false);
    loadData();
  };

  const handleCreateCohort = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCohort.name) return;
    StorageService.createCohort(newCohort.name, newCohort.startDate, newCohort.endDate);
    setNewCohort({
      name: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    setShowAddCohort(false);
    loadData();
  };

  const handleCohortChange = (userId: string, cohortId: string) => {
    StorageService.updateUserCohort(userId, cohortId === 'none' ? null : cohortId);
    loadData();
  };

  return (
    <div className="space-y-12 fade-in">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end border-b border-amber-100/50 pb-8 gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-stone-800 serif italic">Community Controls</h1>
          <p className="text-stone-500 font-light text-lg serif italic">Maintaining the I.M.A.G.E. sanctuary</p>
        </div>
        <div className="flex bg-white rounded-2xl shadow-sm border border-stone-200 p-1.5 self-start">
          <button 
            onClick={() => setActiveTab('users')} 
            className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'users' ? 'bg-stone-800 text-white shadow-md' : 'text-stone-400 hover:text-stone-700'}`}
          >
            <Users size={14} /> Members
          </button>
          <button 
            onClick={() => setActiveTab('cohorts')} 
            className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'cohorts' ? 'bg-stone-800 text-white shadow-md' : 'text-stone-400 hover:text-stone-700'}`}
          >
            <LayoutGrid size={14} /> Cohorts
          </button>
        </div>
      </header>

      {activeTab === 'users' ? (
        <section className="space-y-8">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.3em] flex items-center gap-3">
              Registered Presence <div className="h-1.5 w-1.5 bg-amber-300 rounded-full"></div> {users.length} Souls
            </h2>
            <button onClick={() => setShowAddUser(true)} className="flex items-center gap-2 px-6 py-3 bg-stone-800 text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-stone-900 transition-all shadow-lg border border-stone-700">
              <UserPlus size={16} className="text-amber-300" /> Pre-approve Member
            </button>
          </div>

          {showAddUser && (
            <div className="p-8 bg-white border border-amber-100 rounded-[2.5rem] shadow-xl animate-in slide-in-from-top-4 relative overflow-hidden">
               <div className="absolute inset-0 gold-shimmer opacity-5 pointer-events-none"></div>
              <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                <input type="text" placeholder="First Name" className="px-5 py-4 rounded-2xl border border-amber-50 bg-stone-50 outline-none focus:border-amber-300 serif italic" value={newUser.firstName} onChange={(e) => setNewUser({...newUser, firstName: e.target.value})} required />
                <input type="text" placeholder="Last Name" className="px-5 py-4 rounded-2xl border border-amber-50 bg-stone-50 outline-none focus:border-amber-300 serif italic" value={newUser.lastName} onChange={(e) => setNewUser({...newUser, lastName: e.target.value})} required />
                <input type="email" placeholder="Email" className="px-5 py-4 rounded-2xl border border-amber-50 bg-stone-50 outline-none focus:border-amber-300 serif italic" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} required />
                <div className="flex gap-2">
                   <select className="flex-1 px-4 py-4 rounded-2xl border border-amber-50 bg-stone-50 text-stone-500 font-bold text-[10px] uppercase tracking-widest" value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value as any})}>
                    <option value="user">Member Role</option>
                    <option value="admin">Admin Role</option>
                  </select>
                  <button type="submit" className="bg-stone-800 text-white px-8 py-4 rounded-2xl hover:bg-stone-900 transition-all font-bold text-[10px] uppercase tracking-widest">Add</button>
                  <button type="button" onClick={() => setShowAddUser(false)} className="text-stone-300 hover:text-rose-500 transition-colors px-2"><X size={24} /></button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-[2.5rem] overflow-hidden border border-amber-50 shadow-sm backdrop-blur-sm">
            <table className="w-full text-left">
              <thead className="bg-stone-50/50 text-stone-400 text-[9px] uppercase font-bold tracking-[0.4em]">
                <tr>
                  <th className="px-10 py-6">Member Identity</th>
                  <th className="px-10 py-6">Email Address</th>
                  <th className="px-10 py-6">Journey Cohort</th>
                  <th className="px-10 py-6 text-right">Last Presence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-50/50">
                {users.map(u => (
                  <tr key={u.userId} className="text-stone-600 hover:bg-amber-50/20 transition-colors">
                    <td className="px-10 py-7">
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-500'}`}>
                          {u.firstName[0]}
                        </div>
                        <span className="font-medium serif italic text-xl text-stone-800">{u.firstName} {u.lastName}</span>
                      </div>
                    </td>
                    <td className="px-10 py-7 text-stone-400 font-light text-sm italic">{u.email}</td>
                    <td className="px-10 py-7">
                      <select 
                        className="bg-transparent text-[10px] font-bold uppercase tracking-widest text-stone-500 outline-none cursor-pointer border-b border-stone-100 pb-1 focus:border-amber-300 transition-colors"
                        value={u.cohortId || 'none'}
                        onChange={(e) => handleCohortChange(u.userId, e.target.value)}
                      >
                        <option value="none">Unassigned</option>
                        {cohorts.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-10 py-7 text-right">
                      <div className="flex items-center justify-end gap-2 text-[10px] uppercase font-bold text-amber-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></div>
                        {new Date(u.lastLoginAt).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="space-y-10">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.3em] flex items-center gap-3">
              Journey Cycles <div className="h-1.5 w-1.5 bg-amber-300 rounded-full"></div> {cohorts.length} Cohorts
            </h2>
            <button onClick={() => setShowAddCohort(true)} className="flex items-center gap-2 px-6 py-3 bg-stone-800 text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-stone-900 transition-all shadow-lg border border-stone-700">
              <Plus size={16} className="text-amber-300" /> Initiate New Cycle
            </button>
          </div>

          {showAddCohort && (
            <div className="p-10 bg-white border border-amber-100 rounded-[3rem] shadow-xl animate-in slide-in-from-top-4 relative overflow-hidden">
               <div className="absolute inset-0 gold-shimmer opacity-5 pointer-events-none"></div>
              <form onSubmit={handleCreateCohort} className="space-y-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <label className="text-[9px] uppercase font-bold text-stone-400 tracking-widest px-2">Cycle Name</label>
                    <input type="text" placeholder="e.g., Summer solstice 2025" className="w-full px-5 py-4 rounded-2xl border border-amber-50 bg-stone-50 outline-none focus:border-amber-300 serif italic" value={newCohort.name} onChange={(e) => setNewCohort({...newCohort, name: e.target.value})} required />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[9px] uppercase font-bold text-stone-400 tracking-widest px-2">Start Date</label>
                    <input type="date" className="w-full px-5 py-4 rounded-2xl border border-amber-50 bg-stone-50 outline-none focus:border-amber-300 serif italic" value={newCohort.startDate} onChange={(e) => setNewCohort({...newCohort, startDate: e.target.value})} required />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[9px] uppercase font-bold text-stone-400 tracking-widest px-2">End Date</label>
                    <input type="date" className="w-full px-5 py-4 rounded-2xl border border-amber-50 bg-stone-50 outline-none focus:border-amber-300 serif italic" value={newCohort.endDate} onChange={(e) => setNewCohort({...newCohort, endDate: e.target.value})} required />
                  </div>
                </div>
                <div className="flex justify-end gap-4">
                  <button type="button" onClick={() => setShowAddCohort(false)} className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-stone-400 hover:text-stone-800 transition-colors">Cancel</button>
                  <button type="submit" className="bg-stone-800 text-white px-12 py-4 rounded-2xl hover:bg-stone-900 transition-all font-bold text-[10px] uppercase tracking-widest shadow-lg">Open Cycle</button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {cohorts.map(c => (
              <div key={c.id} className="p-10 bg-white rounded-[3.5rem] border border-amber-50 shadow-sm space-y-8 group hover:shadow-2xl hover:shadow-amber-100/50 transition-all duration-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 text-amber-100/20 group-hover:scale-110 transition-transform duration-1000">
                  <LayoutGrid size={80} strokeWidth={0.5} />
                </div>
                
                <div className="flex justify-between items-start relative z-10">
                  <div className="h-14 w-14 flex items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-sm border border-amber-100 group-hover:bg-stone-800 group-hover:text-amber-300 transition-all duration-500">
                    <Users size={28} strokeWidth={1.5} />
                  </div>
                  <div className="bg-amber-50 px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest text-amber-600 border border-amber-100">
                    Active Sanctuary
                  </div>
                </div>

                <div className="space-y-4 relative z-10">
                  <h3 className="text-3xl font-bold text-stone-800 serif italic group-hover:text-amber-800 transition-colors">{c.name}</h3>
                  <div className="flex items-center gap-4 text-stone-400 text-sm serif italic">
                    <Calendar size={18} className="text-amber-300" />
                    <span>{new Date(c.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} — {new Date(c.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>

                <div className="pt-8 flex items-center justify-between border-t border-amber-50/50 relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(i => (
                        <div key={i} className="h-6 w-6 rounded-full border-2 border-white bg-stone-100 flex items-center justify-center text-[8px] font-bold text-stone-300 uppercase">
                          {c.members.length > 0 ? 'M' : '?'}
                        </div>
                      ))}
                    </div>
                    <span className="text-stone-500 font-bold tracking-widest text-[10px] uppercase ml-2">{c.members.length} Enrolled</span>
                  </div>
                  <button className="text-[9px] font-bold uppercase tracking-widest text-stone-300 hover:text-stone-800 transition-colors flex items-center gap-2 group/btn">
                    View Journey <ChevronDown size={14} className="group-hover/btn:translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ))}

            {!showAddCohort && (
              <button onClick={() => setShowAddCohort(true)} className="h-full min-h-[300px] border-2 border-dashed border-amber-100 rounded-[3.5rem] flex flex-col items-center justify-center text-stone-300 hover:text-amber-500 hover:border-amber-200 transition-all gap-4 group bg-white/40 backdrop-blur-sm">
                <Plus size={48} className="group-hover:rotate-90 transition-transform duration-700" strokeWidth={1} />
                <span className="font-bold uppercase tracking-[0.4em] text-[11px]">Invite New Cycle Presence</span>
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
