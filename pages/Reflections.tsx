
import React, { useState, useEffect } from 'react';
import { User, WeeklyEvaluation, Goal, CheckIn } from '../types';
import { StorageService } from '../store';
import { generateWeeklyReflections } from '../geminiService';
import { Sparkles, History, Quote, Loader2, BarChart2, CheckCircle2, Feather, Compass, Scroll } from 'lucide-react';

export default function Reflections({ user }: { user: User }) {
  const [evaluations, setEvaluations] = useState<WeeklyEvaluation[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setEvaluations(StorageService.getEvaluations(user.userId));
  }, [user.userId]);

  const calculateWeekStats = () => {
    const goals = StorageService.getGoals(user.userId);
    const checkins = StorageService.getAllUserCheckins(user.userId);
    
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weekCheckins = checkins.filter(c => new Date(c.date) >= oneWeekAgo);
    
    const planned = goals.reduce((acc, g) => acc + g.frequencyPerWeek, 0);
    const completed = weekCheckins.length;
    const percentage = planned > 0 ? Math.round((completed / planned) * 100) : 0;

    return { planned, completed, percentage, weekCheckins, goals };
  };

  const handleGenerateEvaluation = async () => {
    setIsGenerating(true);
    const { planned, completed, percentage, weekCheckins, goals } = calculateWeekStats();
    
    const reflectionSummary = await generateWeeklyReflections(goals, weekCheckins, { planned, completed, percentage });
    
    const evaluation: WeeklyEvaluation = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.userId,
      weekEnding: new Date().toISOString(),
      plannedSessions: planned,
      completedSessions: completed,
      consistencyPercentage: percentage,
      reflectionSummary
    };

    StorageService.saveEvaluation(evaluation);
    setEvaluations([evaluation, ...evaluations]);
    setIsGenerating(false);
  };

  return (
    <div className="space-y-20 fade-in pb-20">
      <header className="space-y-4 border-b border-amber-100/50 pb-12">
        <h1 className="text-6xl font-bold text-stone-800 serif italic tracking-tighter">The Looking Glass</h1>
        <p className="text-stone-400 font-light text-2xl serif italic tracking-wide">A gilded space for witnessing the trajectory of your growth.</p>
      </header>

      <div className="bg-white/90 p-14 md:p-20 rounded-[5rem] border border-amber-100 space-y-16 relative overflow-hidden shadow-[0_48px_128px_-32px_rgba(251,191,36,0.1)] group backdrop-blur-xl">
        <div className="absolute inset-0 gold-shimmer opacity-5 pointer-events-none"></div>
        <div className="absolute -top-32 -right-32 p-12 text-amber-100 opacity-20 group-hover:rotate-12 transition-transform duration-[3000ms]">
          <Scroll size={480} strokeWidth={0.5} />
        </div>
        
        <div className="flex flex-col lg:flex-row gap-16 items-center justify-between relative z-10">
          <div className="space-y-8 text-center lg:text-left">
            <h2 className="text-5xl font-bold text-stone-800 flex items-center gap-5 justify-center lg:justify-start serif italic">
              <Feather className="text-amber-500" size={40} /> Cycle Witness
            </h2>
            <p className="text-stone-500 max-w-xl font-light text-2xl leading-relaxed serif italic">
              Allow intelligence to synthesize the threads of your movement across Identity, Money, Access, Gifts, and Emotions.
            </p>
          </div>
          <button
            onClick={handleGenerateEvaluation}
            disabled={isGenerating}
            className="px-20 py-8 bg-stone-800 text-white rounded-[3rem] hover:bg-stone-900 hover:-translate-y-2 transition-all font-bold shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] disabled:bg-stone-200 flex items-center gap-6 group border border-stone-700"
          >
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin text-amber-400" size={40} />
                <span className="text-2xl uppercase tracking-[0.3em]">Synthesizing...</span>
              </>
            ) : (
              <>
                <Sparkles className="group-hover:scale-125 transition-transform text-amber-400" size={40} strokeWidth={1} />
                <span className="text-2xl uppercase tracking-[0.3em] group-hover:text-amber-300">Request Synthesis</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-20">
        <div className="flex items-center gap-10 text-stone-200 px-6">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-100/50"></div>
          <div className="flex items-center gap-4">
            <History className="text-amber-300" size={24} />
            <h3 className="uppercase tracking-[0.6em] text-[12px] font-extrabold text-stone-300">Archives of Awareness</h3>
          </div>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-100/50"></div>
        </div>

        {evaluations.length === 0 && !isGenerating && (
          <div className="py-48 text-center bg-white/50 rounded-[5rem] border border-amber-50 shadow-sm space-y-10 group">
             <div className="h-32 w-32 bg-white rounded-full flex items-center justify-center mx-auto shadow-xl text-stone-100 border border-stone-50 group-hover:text-amber-100 transition-colors duration-1000">
                <Compass size={64} strokeWidth={0.5} />
             </div>
            <p className="text-stone-300 italic font-light serif text-3xl max-w-md mx-auto leading-relaxed">Your historical summaries will materialize here as you honor your rhythms.</p>
          </div>
        )}

        {evaluations.map(evaluation => (
          <article key={evaluation.id} className="bg-white/95 rounded-[5rem] shadow-[0_64px_96px_-48px_rgba(251,191,36,0.1)] border border-amber-50/50 overflow-hidden transform transition-all hover:scale-[1.005] hover:shadow-2xl duration-1000">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-4 p-16 bg-amber-50/20 space-y-16 border-b lg:border-b-0 lg:border-r border-amber-100/30">
                <div className="space-y-4">
                  <span className="text-[11px] uppercase font-bold text-amber-600 tracking-[0.5em]">Cycle Narrative</span>
                  <p className="text-3xl font-bold text-stone-800 serif italic leading-tight">
                    {new Date(evaluation.weekEnding).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                
                <div className="space-y-12">
                  <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-4 text-stone-400">
                      <div className="h-10 w-10 rounded-2xl bg-white border border-amber-50 flex items-center justify-center shadow-sm text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-all">
                        <BarChart2 size={24} />
                      </div>
                      <span className="text-[11px] uppercase font-bold tracking-[0.4em]">Rhythms</span>
                    </div>
                    <span className="text-4xl font-bold text-stone-800 serif italic">{evaluation.completedSessions} <span className="text-stone-200 font-light text-2xl">/ {evaluation.plannedSessions}</span></span>
                  </div>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.5em] text-stone-400">
                      <span>Harmony</span>
                      <span className="text-amber-600 text-lg font-extrabold">{evaluation.consistencyPercentage}%</span>
                    </div>
                    <div className="h-4 w-full bg-white rounded-full overflow-hidden p-1 border border-amber-100/50 shadow-inner">
                      <div className="h-full bg-amber-400 rounded-full transition-all duration-[4000ms] ease-out shadow-sm" style={{ width: `${evaluation.consistencyPercentage}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-8 p-16 md:p-20 space-y-12 relative bg-white">
                <Quote className="absolute -top-16 -right-16 text-amber-50/30 scale-[8] opacity-20 pointer-events-none" size={64} />
                <div className="flex items-center gap-4 text-amber-600 relative z-10">
                  <CheckCircle2 size={32} strokeWidth={1} />
                  <h4 className="text-xs font-extrabold uppercase tracking-[0.6em]">The Witnessed Path</h4>
                </div>
                <div className="relative z-10">
                  <div className="text-stone-600 font-light leading-[1.8] whitespace-pre-wrap italic serif text-3xl md:text-4xl border-l-4 border-amber-100 pl-12 py-4">
                    {evaluation.reflectionSummary}
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      
      <div className="pt-20 text-center text-stone-200">
        <Sparkles size={32} className="mx-auto" />
      </div>
    </div>
  );
}
