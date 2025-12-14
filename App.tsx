import React, { useState } from 'react';
import { SensorDashboard } from './components/SensorDashboard';
import { RestorationNetwork } from './components/RestorationNetwork';
import { CommunityHub } from './components/CommunityHub';
import { LayoutDashboard, Radio, Users, Leaf, Sprout } from 'lucide-react';

enum View {
  DASHBOARD = 'dashboard',
  SENSORS = 'sensors',
  RESTORATION = 'restoration',
  COMMUNITY = 'community'
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.SENSORS);

  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: React.ElementType; label: string }) => (
    <button 
      onClick={() => setCurrentView(view)}
      className={`flex flex-col items-center justify-center w-full py-4 transition-colors border-b-2 ${
        currentView === view 
          ? 'text-emerald-400 border-emerald-400 bg-emerald-400/5' 
          : 'text-slate-400 border-transparent hover:text-emerald-200 hover:bg-slate-800/50'
      }`}
    >
      <Icon size={24} className="mb-1" />
      <span className="text-[10px] uppercase font-bold tracking-wider">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col md:flex-row">
      
      {/* Sidebar Navigation */}
      <nav className="hidden md:flex flex-col w-24 bg-slate-900 border-r border-slate-800 flex-shrink-0 z-20 sticky top-0 h-screen">
        <div className="p-4 flex justify-center mb-4">
          <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sprout className="text-white" size={28} />
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <NavItem view={View.SENSORS} icon={LayoutDashboard} label="Overview" />
          <NavItem view={View.RESTORATION} icon={Radio} label="Network" />
          <NavItem view={View.COMMUNITY} icon={Users} label="Nexus" />
        </div>
        <div className="p-4 text-center">
          <p className="text-[10px] text-slate-600">v1.0.4</p>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 z-50 flex justify-around">
         <NavItem view={View.SENSORS} icon={LayoutDashboard} label="Overview" />
         <NavItem view={View.RESTORATION} icon={Radio} label="Network" />
         <NavItem view={View.COMMUNITY} icon={Users} label="Nexus" />
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto mb-20 md:mb-0 max-w-7xl mx-auto w-full">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
              EcoPulse Nexus
            </h1>
            <p className="text-slate-400 text-sm md:text-base mt-1">Autonomous Biome Regeneration Interface</p>
          </div>
          <div className="hidden md:block">
            <div className="flex items-center space-x-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-mono text-slate-300">SYSTEM ONLINE</span>
            </div>
          </div>
        </header>

        {/* View Switcher */}
        <div className="animate-fade-in-up">
          {currentView === View.SENSORS && <SensorDashboard />}
          {currentView === View.RESTORATION && <RestorationNetwork />}
          {currentView === View.COMMUNITY && <CommunityHub />}
        </div>
      </main>

    </div>
  );
};

export default App;
