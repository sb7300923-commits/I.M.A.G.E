
import React, { useState, useEffect } from 'react';
import { User, Goal, CheckIn, Cohort } from '../types';
import { StorageService } from '../store';
// Added missing Info icon import
import { Plus, Clock, Calendar, MessageSquareText, Wind, Moon, Sun, Sparkles, BookOpen, X, Users, Compass, Heart, Wallet, Key, Zap, Info } from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Identity': <Compass size={18} />,
  'Money': <Wallet size={18} />,
  'Access': <Key size={18} />,
  'Gifts': <Heart size={18} />,
  'Emotions': <Zap size={18} />
};

const CATEGORY_COLORS: Record<string, string> = {
  'Identity': 'text-indigo-500 bg-indigo-50 border-indigo-100',
  'Money': 'text-emerald-500 bg-emerald-50 border-emerald-100',
  'Access': 'text-amber-500 bg-amber-50 border-amber-100',
  'Gifts': 'text-rose-500 bg-rose-50 border-rose-100',
  'Emotions': 'text-violet-500 bg-violet-50 border-violet-100'
};

export default function Dashboard({ user }: { user: User }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState<string | null>(null);
  const [invitation, setInvitation] = useState("");
  const [cohort, setCohort] = useState<Cohort | null>(null);

  const invitations = [
    "Your identity is not a destination, but a continuous unfolding.",
    "Movement is a prayer the body offers to the soul.",
    "Stillness is where the most profound growth takes root.",
    "Grace is found in the honest assessment of one's energy.",
    "The rhythm you choose today honors the person you are becoming."
  ];

  useEffect(() => {
    loadGoals();
    setInvitation(invitations[Math.floor(Math.random() * invitations.length)]);
    if (user.cohortId) {
      const cohorts = StorageService.getCohorts();
      setCohort(cohorts.find(c => c.id === user.cohortId) || null);
    }
  }, [user.userId, user.cohortId]);

  const loadGoals = () => setGoals(StorageService.getGoals(user.userId));

  const [newGoal, setNewGoal] = useState({
    title: '',
    category: 'Identity',
    frequency: 3,
    duration: 30,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const [checkInData, setCheckInData] = useState({
    duration: 30,
    notes: '',
    mood: 'peaceful' as any
  });

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.title.trim()) return;

    const goal: Goal = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.userId,
      title: newGoal.title,
      category: newGoal.category,
      frequencyPerWeek: newGoal.frequency,
      duration: newGoal.duration,
      startDate: newGoal.startDate,
      endDate: newGoal.endDate,
      isCompleted: false,
      createdAt: new Date().toISOString()
    };

    StorageService.saveGoal(goal);
    setNewGoal({ 
      title: '', 
      category: 'Identity', 
      frequency: 3, 
      duration: 30,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    setIsAdding(false);
    loadGoals();
  };

  const handleSaveCheckIn = (goalId: string) => {
    const checkin: CheckIn = {
      id: Math.random().toString(36).substr(2, 9),
      goalId,
      userId: user.userId,
      date: new Date().toISOString(),
      durationCompleted: checkInData.duration,
      notes: checkInData.notes,
      mood: checkInData.mood
    };

    StorageService.saveCheckIn(checkin);
    setCheckInData({ duration: 30, notes: '', mood: 'peaceful' });
    setShowCheckIn(null);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Peaceful morning", icon: <Sun className="text-amber-400" size={32} /> };
    if (hour < 18) return { text: "Gentle afternoon", icon: <Wind className="text-amber-300" size={32} /> };
    return { text: "Soft evening", icon: <Moon className="text-stone-400" size={32} /> };
  };

  const greeting = getGreeting();

  const getRhythmCount = (goalId: string) => {
    const checkins = StorageService.getCheckinsForGoal(goalId);
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    return checkins.filter(c => new Date(c.date) >= startOfWeek).length;
  };

  return (
    <div className="space-y-12 fade-in pb-20">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end border-b border-amber-100/50 pb-10 relative gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            {greeting.icon}
            <h1 className="text-5xl md:text-6xl font-bold text-stone-800 serif italic tracking-tight">{greeting.text}, {user.firstName}</h1>
          </div>
          <p className="text-stone-400 font-light text-xl serif italic tracking-wide">Take a breath. Your journey is yours to define.</p>
        </div>

        {cohort && (
          <div className="bg-white/80 px-8 py-5 rounded-[2rem] border border-amber-100 shadow-xl shadow-amber-50/20 backdrop-blur-sm flex items-center gap-5 group">
            <div className="h-12 w-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 transition-colors group-hover:bg-stone-800 group-hover:text-amber-300">
              <Users size={24} />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-stone-400">{cohort.name}</p>
              <div className="flex items-center gap-3">
                <div className="w-28 h-1.5 bg-stone-100 rounded-full overflow-hidden border border-amber-50">
                  <div className="h-full bg-amber-400 transition-all duration-1000 shadow-sm" style={{ width: `45%` }}></div>
                </div>
                <span className="text-xs font-bold text-stone-500">45% Path</span>
              </div>
            </div>
          </div>
        )}
      </header>

      {!isAdding && (
        <div className="bg-white/90 p-12 rounded-[4rem] border border-white flex flex-col md:flex-row items-center gap-12 relative overflow-hidden group shadow-2xl shadow-amber-100/10 backdrop-blur-md">
          <div className="absolute inset-0 gold-shimmer opacity-5 pointer-events-none"></div>
          <div className="h-20 w-20 flex items-center justify-center rounded-[2rem] bg-white text-amber-500 shadow-lg shrink-0 border border-amber-50 relative z-10">
            <Sparkles size={40} strokeWidth={1} />
          </div>
          <div className="space-y-3 text-center md:text-left relative z-10 max-w-2xl">
            <h4 className="text-[11px] uppercase font-bold tracking-[0.4em] text-amber-600 mb-1">A Sacred Whisper</h4>
            <p className="text-stone-700 italic font-light serif text-3xl leading-relaxed">"{invitation}"</p>
          </div>
        </div>
      )}

      {isAdding ? (
        <div className="bg-white/95 p-12 md:p-16 rounded-[5rem] border border-amber-100 space-y-16 animate-in fade-in zoom-in-95 duration-700 shadow-[0_32px_128px_-32px_rgba(251,191,36,0.15)] relative overflow-hidden">
          <div className="absolute -top-24 -right-24 p-12 text-amber-50 opacity-20 rotate-12">
            <Compass size={400} strokeWidth={0.5} />
          </div>
          
          <header className="flex justify-between items-start relative z-10">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-500">
                <Sparkles size={24} />
                <span className="text-[11px] uppercase font-bold tracking-[0.5em]">The Crafting Room</span>
              </div>
              <h2 className="text-6xl md:text-7xl font-bold text-stone-800 serif italic tracking-tighter">Define a Rhythm</h2>
              <p className="text-stone-400 text-2xl serif italic max-w-xl leading-relaxed">
                "Small, consistent movements lead to profound shifts. Choose what honors your energy."
              </p>
            </div>
            <button 
              onClick={() => setIsAdding(false)}
              className="p-6 bg-stone-50 text-stone-300 hover:text-stone-800 rounded-full transition-all border border-stone-100 hover:shadow-2xl hover:scale-105"
            >
              <X size={36} strokeWidth={1} />
            </button>
          </header>

          <form onSubmit={handleAddGoal} className="space-y-20 relative z-10">
            <div className="space-y-10">
              <div className="flex items-center gap-5">
                 <div className="h-10 w-10 rounded-full bg-stone-800 flex items-center justify-center text-amber-400 text-sm font-bold shadow-lg">1</div>
                 <h3 className="text-2xl font-bold uppercase tracking-[0.25em] text-stone-700 serif italic">The Essence</h3>
              </div>
              <div className="space-y-14 pl-14">
                <div className="space-y-4">
                  <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.4em] px-2">Naming the Movement</label>
                  <input
                    autoFocus
                    type="text"
                    placeholder="e.g., Evening Gratitude Flow"
                    className="w-full text-5xl font-light border-b-2 border-amber-50 focus:border-amber-300 outline-none pb-6 transition-all placeholder:text-stone-100 bg-transparent serif italic text-stone-800"
                    value={newGoal.title}
                    onChange={e => setNewGoal({...newGoal, title: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-6">
                  <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.4em] px-2">Facets of I.M.A.G.E.</label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {Object.keys(CATEGORY_ICONS).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNewGoal({...newGoal, category: cat})}
                        className={`flex flex-col items-center gap-3 py-6 rounded-3xl border transition-all duration-500 ${newGoal.category === cat ? 'bg-stone-800 text-white border-stone-800 shadow-2xl scale-105' : 'bg-white text-stone-400 border-amber-50 hover:border-amber-200 hover:bg-amber-50/30'}`}
                      >
                        <div className={`${newGoal.category === cat ? 'text-amber-400' : 'text-stone-300'}`}>
                          {/* Fix line 223: Cast to React.ReactElement<any> to allow 'size' prop when cloning */}
                          {React.cloneElement(CATEGORY_ICONS[cat] as React.ReactElement<any>, { size: 28 })}
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em]">{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
              <div className="space-y-10">
                <div className="flex items-center gap-5">
                   <div className="h-10 w-10 rounded-full bg-stone-800 flex items-center justify-center text-amber-400 text-sm font-bold shadow-lg">2</div>
                   <h3 className="text-2xl font-bold uppercase tracking-[0.25em] text-stone-700 serif italic">The Tempo</h3>
                </div>
                <div className="space-y-12 pl-14">
                  <div className="space-y-6">
                    <div className="flex justify-between items-center px-2">
                      <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.4em]">Times Weekly</label>
                      <span className="text-3xl font-bold text-amber-600 serif italic">{newGoal.frequency}</span>
                    </div>
                    <input 
                      type="range" min="1" max="7" 
                      className="w-full accent-stone-800 h-1.5 rounded-full cursor-pointer"
                      value={newGoal.frequency}
                      onChange={e => setNewGoal({...newGoal, frequency: parseInt(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center px-2">
                      <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.4em]">Minutes</label>
                      <span className="text-3xl font-bold text-amber-600 serif italic">{newGoal.duration}</span>
                    </div>
                    <input 
                      type="range" min="5" max="120" step="5"
                      className="w-full accent-stone-800 h-1.5 rounded-full cursor-pointer"
                      value={newGoal.duration}
                      onChange={e => setNewGoal({...newGoal, duration: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-10">
                <div className="flex items-center gap-5">
                   <div className="h-10 w-10 rounded-full bg-stone-800 flex items-center justify-center text-amber-400 text-sm font-bold shadow-lg">3</div>
                   <h3 className="text-2xl font-bold uppercase tracking-[0.25em] text-stone-700 serif italic">The Bounds</h3>
                </div>
                <div className="space-y-10 pl-14">
                  <div className="space-y-3">
                    <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.4em] px-2">Cycle Start</label>
                    <input 
                      type="date"
                      className="w-full bg-stone-50 p-6 rounded-[2rem] border border-amber-50 outline-none focus:border-amber-300 transition-all font-light text-stone-700 serif italic text-xl shadow-inner"
                      value={newGoal.startDate}
                      onChange={e => setNewGoal({...newGoal, startDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.4em] px-2">Rest Phase</label>
                    <input 
                      type="date"
                      className="w-full bg-stone-50 p-6 rounded-[2rem] border border-amber-50 outline-none focus:border-amber-300 transition-all font-light text-stone-700 serif italic text-xl shadow-inner"
                      value={newGoal.endDate}
                      onChange={e => setNewGoal({...newGoal, endDate: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-16 border-t border-amber-100 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-start gap-4 text-stone-400 max-w-md">
                {/* Fixed line 297: Info icon is now imported correctly */}
                <Info size={24} className="shrink-0 text-amber-300" />
                <p className="font-light italic serif text-2xl leading-relaxed">
                  "This intention is a gentle scaffolding for your day, not a cage. Be honest with your current capacity."
                </p>
              </div>
              <div className="flex gap-6 w-full md:w-auto">
                <button type="button" onClick={() => setIsAdding(false)} className="px-10 py-6 text-stone-400 font-bold text-xs tracking-widest uppercase hover:text-stone-800 transition-colors">Cancel</button>
                <button type="submit" className="px-20 py-7 bg-stone-800 text-white rounded-[2.5rem] shadow-2xl hover:bg-stone-900 hover:-translate-y-1 transition-all font-bold text-sm tracking-[0.5em] uppercase border border-stone-700 group">
                  <span className="group-hover:text-amber-300 transition-colors">Invoke Rhythm</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <section className="space-y-12">
          <div className="flex justify-between items-center px-8">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.5em] text-stone-400 flex items-center gap-5">
              Current Movements <div className="h-2 w-2 bg-amber-300 rounded-full animate-pulse"></div> <span className="text-amber-600 font-extrabold">{goals.length} Actively Honored</span>
            </h2>
            <button 
              onClick={() => setIsAdding(true)}
              className="text-stone-600 hover:text-white transition-all flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] bg-white px-8 py-4 rounded-full border border-amber-100 shadow-sm hover:bg-stone-800 hover:border-stone-800 hover:shadow-2xl"
            >
              <Plus size={16} strokeWidth={3} /> New Movement
            </button>
          </div>

          <div className="grid grid-cols-1 gap-10">
            {goals.length === 0 && (
              <div className="py-48 text-center bg-white/40 rounded-[5rem] border border-dashed border-amber-200/50 space-y-10 group hover:bg-white/60 transition-all duration-1000">
                <div className="h-32 w-32 bg-white rounded-full flex items-center justify-center mx-auto shadow-2xl text-amber-100 border border-amber-50 group-hover:scale-110 transition-transform duration-1000">
                  <BookOpen size={64} strokeWidth={0.5} />
                </div>
                <div className="space-y-4">
                  <p className="text-stone-400 italic font-light serif text-4xl max-w-md mx-auto leading-relaxed">Your journey begins when you invite your first intention into the room.</p>
                  <button onClick={() => setIsAdding(true)} className="text-amber-600 font-bold uppercase tracking-[0.5em] text-xs hover:text-amber-700 underline underline-offset-8 decoration-amber-200">Invoke Now</button>
                </div>
              </div>
            )}

            {goals.map(goal => {
              const facetColors = CATEGORY_COLORS[goal.category] || 'text-stone-500 bg-stone-50 border-stone-100';
              const rhythmDone = getRhythmCount(goal.id);
              const rhythmMax = goal.frequencyPerWeek;

              return (
                <div key={goal.id} className={`group bg-white/95 rounded-[4rem] border border-white shadow-sm overflow-hidden transition-all duration-1000 hover:shadow-[0_64px_96px_-32px_rgba(251,191,36,0.12)] backdrop-blur-xl ${showCheckIn === goal.id ? 'ring-2 ring-amber-300 shadow-2xl' : ''}`}>
                  <div className="p-12 md:p-14 flex flex-col md:flex-row items-center md:justify-between gap-10">
                    <div className="space-y-6 text-center md:text-left">
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-5">
                        <span className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.4em] px-6 py-2.5 rounded-full border shadow-sm ${facetColors}`}>
                          {CATEGORY_ICONS[goal.category]} {goal.category}
                        </span>
                        <h3 className="text-4xl md:text-5xl font-bold text-stone-800 serif italic tracking-tight">{goal.title}</h3>
                      </div>
                      <div className="flex items-center justify-center md:justify-start gap-12 text-stone-400">
                        <div className="flex items-center gap-4">
                          <Calendar size={22} className="text-amber-300" /> 
                          <div className="flex flex-col">
                            <span className="text-stone-800 font-bold serif italic text-2xl leading-none">{rhythmDone} <span className="text-stone-200 font-light mx-1">/</span> {rhythmMax}</span>
                            <span className="text-[9px] uppercase font-bold tracking-[0.3em] opacity-60">This Rhythm</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Clock size={22} className="text-amber-300" /> 
                          <div className="flex flex-col">
                            <span className="text-stone-600 serif italic text-2xl leading-none">{goal.duration}m</span>
                            <span className="text-[9px] uppercase font-bold tracking-[0.3em] opacity-60">Duration</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setShowCheckIn(goal.id === showCheckIn ? null : goal.id)}
                      className={`h-24 w-24 rounded-[2.5rem] flex items-center justify-center transition-all duration-1000 shadow-2xl border-2 ${showCheckIn === goal.id ? 'bg-stone-800 text-white rotate-180 border-stone-700' : 'bg-white text-stone-300 hover:bg-stone-800 hover:text-amber-300 border-amber-50 group-hover:scale-105'}`}
                    >
                      <MessageSquareText size={40} strokeWidth={1} />
                    </button>
                  </div>

                  {showCheckIn === goal.id && (
                    <div className="px-14 pb-14 pt-8 bg-amber-50/20 border-t border-amber-100/50 space-y-14 animate-in slide-in-from-top-12 duration-1000">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-14">
                        <div className="space-y-4">
                          <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.5em] px-4">Minutes Observed</label>
                          <input 
                            type="number" 
                            className="w-full bg-white p-8 rounded-[2rem] border-2 border-transparent outline-none text-4xl text-stone-800 font-light focus:border-amber-300 transition-all serif shadow-2xl shadow-amber-900/5" 
                            value={checkInData.duration} 
                            onChange={e => setCheckInData({...checkInData, duration: parseInt(e.target.value)})} 
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.5em] px-4">Experience Tone</label>
                          <div className="grid grid-cols-2 gap-4">
                            {['peaceful', 'challenging', 'neutral', 'energized'].map(m => (
                              <button 
                                key={m} 
                                onClick={() => setCheckInData({...checkInData, mood: m as any})} 
                                className={`py-6 rounded-[2rem] text-[10px] uppercase font-bold tracking-[0.3em] border transition-all duration-700 ${checkInData.mood === m ? 'bg-stone-800 text-white border-stone-800 shadow-2xl scale-105' : 'bg-white text-stone-400 border-amber-50 hover:border-amber-300 hover:shadow-lg'}`}
                              >
                                {m}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <label className="text-[11px] uppercase font-bold text-stone-400 tracking-[0.5em] px-4">Reflection Note</label>
                        <textarea 
                          className="w-full h-60 bg-white p-10 rounded-[3rem] border-2 border-transparent outline-none resize-none text-stone-700 font-light text-2xl italic serif focus:border-amber-300 transition-all shadow-2xl shadow-amber-900/5" 
                          placeholder="What did you notice in the quiet spaces? Capture the textures of your experience..." 
                          value={checkInData.notes} 
                          onChange={e => setCheckInData({...checkInData, notes: e.target.value})} 
                        />
                      </div>
                      <div className="flex flex-col md:flex-row justify-between items-center gap-8 pt-12 border-t border-amber-100">
                        <p className="text-stone-400 italic serif text-xl font-light">"Every check-in is an act of self-witnessing."</p>
                        <div className="flex gap-6 w-full md:w-auto">
                          <button onClick={() => setShowCheckIn(null)} className="px-10 py-6 text-stone-400 font-bold text-xs uppercase tracking-[0.4em] hover:text-stone-600 transition-colors">Return</button>
                          <button onClick={() => handleSaveCheckIn(goal.id)} className="px-20 py-6 bg-stone-800 text-white rounded-[2rem] shadow-2xl hover:bg-stone-900 transition-all font-bold text-xs tracking-[0.5em] uppercase border border-stone-700 group">
                             <span className="group-hover:text-amber-400 transition-colors">Seal Reflection</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!isAdding && (
        <div className="pt-32 text-center space-y-8 max-w-2xl mx-auto pb-10">
          <div className="h-px w-32 bg-amber-100 mx-auto"></div>
          <p className="text-stone-400 font-light italic serif text-3xl leading-relaxed">
            "Your identity is not found in the completion of tasks, but in the quality of the awareness you bring to your moments."
          </p>
          <div className="h-px w-16 bg-amber-50 mx-auto"></div>
        </div>
      )}
    </div>
  );
}
