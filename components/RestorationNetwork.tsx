import React, { useState } from 'react';
import { RestorationUnit, UnitStatus, LocationAnalysis } from '../types';
import { Battery, Zap, AlertTriangle, MapPin, Radio, Crosshair, Search, Globe, Sprout } from 'lucide-react';
import { analyzeLocationContext } from '../services/geminiService';

const MOCK_UNITS: RestorationUnit[] = [
  { id: 'U-101', name: 'Seeder Alpha', type: 'Seeder', status: UnitStatus.ACTIVE, batteryLevel: 78, location: { x: 20, y: 30 }, currentTask: 'Dispersing native seeds' },
  { id: 'U-102', name: 'Hydra Beta', type: 'Watering', status: UnitStatus.IDLE, batteryLevel: 45, location: { x: 55, y: 20 } },
  { id: 'U-103', name: 'Sentry Gamma', type: 'Monitor', status: UnitStatus.CHARGING, batteryLevel: 12, location: { x: 80, y: 60 } },
  { id: 'U-104', name: 'Pollinator Delta', type: 'Pollinator', status: UnitStatus.MAINTENANCE, batteryLevel: 0, location: { x: 40, y: 80 }, currentTask: 'Rotor repair needed' },
];

export const RestorationNetwork: React.FC = () => {
  // Analysis State
  const [cityInput, setCityInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<LocationAnalysis | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityInput) return;
    
    setIsAnalyzing(true);
    const result = await analyzeLocationContext(cityInput);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      
      {/* Map View & Intelligence Panel */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Map */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden relative min-h-[400px]">
          <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur p-2 rounded border border-slate-700">
             <h3 className="text-emerald-400 text-sm font-bold flex items-center"><MapPin size={16} className="mr-2"/> Active Network Grid</h3>
          </div>
          
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-20" style={{ 
              backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', 
              backgroundSize: '40px 40px' 
          }}></div>

          {/* Units on Map */}
          {MOCK_UNITS.map(unit => (
            <div 
              key={unit.id}
              className="absolute group cursor-pointer transition-all duration-500"
              style={{ left: `${unit.location.x}%`, top: `${unit.location.y}%` }}
            >
              <div className={`w-4 h-4 rounded-full ${unit.status === UnitStatus.ACTIVE ? 'bg-emerald-500 animate-pulse' : unit.status === UnitStatus.MAINTENANCE ? 'bg-red-500' : 'bg-amber-500'} shadow-[0_0_15px_rgba(16,185,129,0.5)]`} />
              <div className="absolute left-6 top-[-10px] bg-slate-900/90 border border-slate-600 p-2 rounded text-xs w-32 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <p className="font-bold text-white">{unit.name}</p>
                <p className="text-slate-400">{unit.status}</p>
              </div>
            </div>
          ))}
        </div>

        {/* AI Regional Intelligence */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center text-cyan-400">
            <Globe className="mr-2" size={24} /> Eco-Sector Intelligence
          </h3>
          <p className="text-sm text-slate-400 mb-4">
            Identify the city or region where the Nexus System is deployed to generate targeted restoration protocols.
          </p>

          <form onSubmit={handleAnalyze} className="flex gap-2 mb-6">
             <div className="relative flex-1">
               <MapPin className="absolute left-3 top-3 text-slate-500" size={16} />
               <input 
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Enter City or Region (e.g. San Francisco, Amazon Basin)"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg py-2.5 pl-10 text-sm text-white focus:border-cyan-500 outline-none"
               />
             </div>
             <button 
              type="submit"
              disabled={isAnalyzing || !cityInput}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-6 rounded-lg font-medium transition-colors text-sm flex items-center"
             >
               {isAnalyzing ? 'Scanning...' : 'Analyze Area'}
             </button>
          </form>

          {analysis && (
            <div className="animate-fade-in bg-slate-900/50 rounded-lg p-5 border border-slate-700/50">
              <div className="flex justify-between items-start mb-4">
                 <h4 className="text-lg font-bold text-white uppercase tracking-wider">{analysis.region}</h4>
                 <span className="text-xs bg-cyan-900 text-cyan-200 px-2 py-1 rounded">Report Ready</span>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                   <h5 className="text-xs font-bold text-red-400 uppercase mb-2">Key Challenges</h5>
                   <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
                     {analysis.challenges.map((c, i) => <li key={i}>{c}</li>)}
                   </ul>
                </div>
                <div>
                   <h5 className="text-xs font-bold text-green-400 uppercase mb-2">Native Species Protocol</h5>
                   <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
                     {analysis.nativeSpecies.map((s, i) => <li key={i}>{s}</li>)}
                   </ul>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-700/50">
                 <h5 className="text-xs font-bold text-purple-400 uppercase mb-1">Strategic Recommendation</h5>
                 <p className="text-sm text-slate-300 italic">"{analysis.strategy}"</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Unit Status List */}
      <div className="space-y-4 overflow-y-auto max-h-[800px] pr-2">
        <h3 className="text-xl font-bold text-slate-200 sticky top-0 bg-[#0f172a] py-2 z-10 flex items-center">
          <Radio className="mr-2 text-emerald-500" /> Active Units
        </h3>
        {MOCK_UNITS.map(unit => (
          <div key={unit.id} className="bg-slate-800 border border-slate-700 p-4 rounded-lg hover:border-emerald-500/50 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center">
                <Crosshair size={16} className="text-slate-500 mr-2" />
                <span className="font-mono text-sm font-bold text-emerald-200">{unit.name}</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                unit.status === UnitStatus.ACTIVE ? 'border-emerald-500 text-emerald-500' :
                unit.status === UnitStatus.MAINTENANCE ? 'border-red-500 text-red-500' :
                'border-amber-500 text-amber-500'
              }`}>
                {unit.status.toUpperCase()}
              </span>
            </div>
            
            <p className="text-xs text-slate-400 mb-3">{unit.type} Unit • ID: {unit.id}</p>
            
            {unit.currentTask && (
              <div className="bg-slate-900/50 p-2 rounded mb-3 border-l-2 border-emerald-500">
                <p className="text-xs text-slate-300 italic">Current Task: {unit.currentTask}</p>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center">
                <Battery size={14} className={`mr-1 ${unit.batteryLevel < 20 ? 'text-red-400' : 'text-slate-400'}`} />
                <span>{unit.batteryLevel}%</span>
              </div>
              <div className="flex items-center">
                {unit.status === UnitStatus.MAINTENANCE && <AlertTriangle size={14} className="text-red-400 mr-1" />}
                <span>Coords: {unit.location.x}, {unit.location.y}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};