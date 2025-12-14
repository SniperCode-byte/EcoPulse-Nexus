import React, { useState } from 'react';
import { EcoHabit, CommunityPost } from '../types';
import { getAiHabitSuggestions } from '../services/geminiService';
import { Leaf, Users, Award, Star, ArrowUp, Lightbulb } from 'lucide-react';

export const CommunityHub: React.FC = () => {
  const [ecoScore, setEcoScore] = useState(72);
  const [habits, setHabits] = useState<EcoHabit[]>([
    { id: '1', title: 'Walk to work', impact: 5, completed: true, category: 'Energy' },
    { id: '2', title: 'Compost organic waste', impact: 8, completed: false, category: 'Waste' },
    { id: '3', title: 'Water plants with rain water', impact: 4, completed: false, category: 'Water' },
  ]);
  const [loadingHabits, setLoadingHabits] = useState(false);

  const posts: CommunityPost[] = [
    { id: 'p1', user: 'EcoWarrior99', action: 'Restored 50sqm of wetlands', scoreDelta: +150, timeAgo: '2h' },
    { id: 'p2', user: 'GreenThumb', action: 'Deployed 3 new sensor nodes', scoreDelta: +45, timeAgo: '5h' },
    { id: 'p3', user: 'SolarQueen', action: 'Optimized Seeder Drone routes', scoreDelta: +30, timeAgo: '1d' },
  ];

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        // Optimistically update score
        setEcoScore(s => h.completed ? s - h.impact : s + h.impact);
        return { ...h, completed: !h.completed };
      }
      return h;
    }));
  };

  const loadNewHabits = async () => {
    setLoadingHabits(true);
    const suggestions = await getAiHabitSuggestions(ecoScore);
    const newHabitsObj: EcoHabit[] = suggestions.map((s, i) => ({
      id: `ai-${Date.now()}-${i}`,
      title: s,
      impact: Math.floor(Math.random() * 5) + 3,
      completed: false,
      category: 'Nature'
    }));
    setHabits(prev => [...prev, ...newHabitsObj]);
    setLoadingHabits(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Score Card */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-800/50 p-8 rounded-2xl text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <Leaf className="mx-auto text-emerald-400 mb-4" size={48} />
          <h2 className="text-3xl font-bold text-white mb-2">{ecoScore}</h2>
          <p className="text-emerald-200/70 text-sm uppercase tracking-wider mb-6">Your Community EcoScore</p>
          
          <div className="w-full bg-slate-800 rounded-full h-3 mb-2">
            <div className="bg-emerald-500 h-3 rounded-full" style={{ width: `${ecoScore}%` }}></div>
          </div>
          <p className="text-xs text-slate-400">Top 15% of Nexus Contributors</p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl">
          <h3 className="font-bold text-white mb-4 flex items-center">
            <Users className="mr-2 text-blue-400" size={20} /> Community Feed
          </h3>
          <div className="space-y-4">
            {posts.map(post => (
              <div key={post.id} className="flex items-start border-b border-slate-700/50 pb-3 last:border-0 last:pb-0">
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center mr-3 flex-shrink-0 text-xs font-bold text-slate-300">
                  {post.user.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex justify-between items-baseline w-full">
                    <p className="text-sm font-semibold text-slate-200">{post.user}</p>
                    <span className="text-[10px] text-slate-500">{post.timeAgo}</span>
                  </div>
                  <p className="text-xs text-slate-400">{post.action}</p>
                  <p className="text-xs text-emerald-400 font-mono mt-1 flex items-center">
                    <ArrowUp size={10} className="mr-1" /> {post.scoreDelta} pts
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Habits & AI */}
      <div className="lg:col-span-2">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">Daily Habits</h2>
          <button 
            onClick={loadNewHabits}
            disabled={loadingHabits}
            className="flex items-center text-xs bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-full transition-colors"
          >
            {loadingHabits ? <div className="animate-spin w-3 h-3 border-2 border-white rounded-full border-t-transparent mr-2"/> : <Lightbulb size={14} className="mr-2" />}
            Get AI Suggestions
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {habits.map(habit => (
            <div 
              key={habit.id}
              onClick={() => toggleHabit(habit.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 flex items-center justify-between group ${
                habit.completed 
                  ? 'bg-emerald-900/20 border-emerald-500/50' 
                  : 'bg-slate-800/40 border-slate-700 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-colors ${
                  habit.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500'
                }`}>
                  {habit.completed && <Award size={14} className="text-white" />}
                </div>
                <div>
                  <p className={`text-sm font-medium ${habit.completed ? 'text-emerald-300 line-through' : 'text-slate-200'}`}>
                    {habit.title}
                  </p>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wide">{habit.category}</span>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-xs font-bold font-mono ${habit.completed ? 'text-emerald-400' : 'text-slate-500'}`}>
                  +{habit.impact} pts
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-slate-700">
           <h3 className="text-lg font-bold text-white mb-2 flex items-center">
             <Star className="text-yellow-400 mr-2" fill="currentColor" /> Nexus Rewards
           </h3>
           <p className="text-sm text-slate-300 mb-4">
             Boost your EcoScore to unlock real-world perks like seed kits, carbon credits, and local produce vouchers.
           </p>
           <div className="flex space-x-2">
              {[1,2,3].map(i => (
                <div key={i} className="h-16 w-16 bg-slate-800 rounded-lg flex items-center justify-center border border-slate-700 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-not-allowed">
                  <Award className="text-yellow-500" />
                </div>
              ))}
           </div>
        </div>
      </div>

    </div>
  );
};
