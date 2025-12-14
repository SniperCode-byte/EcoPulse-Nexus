import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { SensorData } from '../types';
import { analyzeRegeneration, generateFutureVision } from '../services/geminiService';
import { Activity, Thermometer, Droplets, Wind, Zap, RefreshCw, Eye, MapPin, Calendar, Plus, Table as TableIcon } from 'lucide-react';

const INITIAL_DATA: SensorData[] = [
  { id: '1', location: 'Alpha Base', timestamp: '2023-10-24 08:00', temperature: 22, humidity: 45, soilPh: 6.8, co2Level: 410, biodiversityIndex: 65 },
  { id: '2', location: 'Alpha Base', timestamp: '2023-10-24 10:00', temperature: 24, humidity: 42, soilPh: 6.7, co2Level: 415, biodiversityIndex: 66 },
  { id: '3', location: 'Beta Site', timestamp: '2023-10-24 12:00', temperature: 28, humidity: 38, soilPh: 6.9, co2Level: 420, biodiversityIndex: 64 },
  { id: '4', location: 'Alpha Base', timestamp: '2023-10-25 09:00', temperature: 27, humidity: 40, soilPh: 6.8, co2Level: 418, biodiversityIndex: 67 },
];

export const SensorDashboard: React.FC = () => {
  const [history, setHistory] = useState<SensorData[]>(INITIAL_DATA);
  const [locations, setLocations] = useState<string[]>(['Alpha Base', 'Beta Site', 'Gamma Outpost']);
  
  // Selection State
  const [selectedLocation, setSelectedLocation] = useState<string>('Alpha Base');
  
  // Input State
  const [dateInput, setDateInput] = useState(new Date().toISOString().split('T')[0]);
  const [timeInput, setTimeInput] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  const [tempInput, setTempInput] = useState('25.0');
  const [humidityInput, setHumidityInput] = useState('45');
  const [phInput, setPhInput] = useState('7.0');
  const [co2Input, setCo2Input] = useState('415');
  const [newLocationInput, setNewLocationInput] = useState('');
  const [isAddingLocation, setIsAddingLocation] = useState(false);

  // Derived State
  const filteredHistory = history.filter(d => d.location === selectedLocation);
  const currentReading = filteredHistory.length > 0 ? filteredHistory[filteredHistory.length - 1] : { 
    temperature: 0, humidity: 0, soilPh: 0, co2Level: 0, biodiversityIndex: 0, location: selectedLocation, id: '0', timestamp: 'N/A' 
  };

  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [aiReport, setAiReport] = useState<{ text: string; score: number; actions: string[] } | null>(null);
  const [visionImage, setVisionImage] = useState<string | null>(null);

  const handleManualInput = (e: React.FormEvent) => {
    e.preventDefault();
    
    let loc = selectedLocation;
    if (isAddingLocation && newLocationInput) {
      loc = newLocationInput;
      if (!locations.includes(loc)) {
        setLocations([...locations, loc]);
      }
      setIsAddingLocation(false);
      setSelectedLocation(loc);
      setNewLocationInput('');
    }

    const newData: SensorData = {
      id: Date.now().toString(),
      location: loc,
      timestamp: `${dateInput} ${timeInput}`,
      temperature: parseFloat(tempInput),
      humidity: parseFloat(humidityInput),
      soilPh: parseFloat(phInput),
      co2Level: parseFloat(co2Input),
      biodiversityIndex: Math.floor(Math.random() * (80 - 60) + 60) // Simulated calculation
    };
    
    // Sort history by date whenever new data is added
    const newHistory = [...history, newData].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    setHistory(newHistory);
    
    // Reset AI reports when new data comes in
    setAiReport(null);
    setVisionImage(null);
  };

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    const report = await analyzeRegeneration(currentReading);
    setAiReport({
      text: report.predictionText,
      score: report.regenerationScore,
      actions: report.suggestedActions
    });
    setIsAnalyzing(false);
  };

  const runVisualizer = async () => {
    setIsVisualizing(true);
    const imgUrl = await generateFutureVision(currentReading);
    setVisionImage(imgUrl);
    setIsVisualizing(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Location Selector Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 bg-slate-800 p-2 rounded-lg border border-slate-700">
           <MapPin className="text-emerald-400" size={20} />
           <span className="text-slate-400 text-sm">Monitoring Sector:</span>
           <select 
            value={selectedLocation} 
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="bg-transparent text-white font-bold outline-none cursor-pointer"
           >
             {locations.map(loc => <option key={loc} value={loc} className="bg-slate-900">{loc}</option>)}
           </select>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Last Update: {currentReading.timestamp}
        </div>
      </div>

      {/* Top Stats Row (Based on Selected Location) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Temp', val: `${currentReading.temperature}°C`, icon: Thermometer, color: 'text-orange-400' },
          { label: 'Humidity', val: `${currentReading.humidity}%`, icon: Droplets, color: 'text-blue-400' },
          { label: 'Soil pH', val: currentReading.soilPh, icon: Activity, color: 'text-emerald-400' },
          { label: 'CO2', val: `${currentReading.co2Level} ppm`, icon: Wind, color: 'text-gray-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-800/50 backdrop-blur border border-slate-700 p-4 rounded-xl flex items-center space-x-4">
            <div className={`p-3 rounded-lg bg-slate-700/50 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-bold font-mono">{stat.val}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700 p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center text-emerald-400">
            <Activity className="mr-2" size={20} /> {selectedLocation} Trends
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredHistory}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fb923c" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#fb923c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="timestamp" stroke="#94a3b8" tickFormatter={(t) => t.split(' ')[0].slice(5)} />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }}
                />
                <Area type="monotone" dataKey="temperature" stroke="#fb923c" fillOpacity={1} fill="url(#colorTemp)" />
                <Line type="monotone" dataKey="humidity" stroke="#60a5fa" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enhanced Input Panel */}
        <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-4 text-emerald-400 flex items-center justify-between">
            <span>Data Entry Terminal</span>
          </h3>
          <form onSubmit={handleManualInput} className="space-y-4">
            
            {/* Location Toggle */}
            <div className="bg-slate-900/50 p-3 rounded border border-slate-700">
              <div className="flex justify-between items-center mb-2">
                 <label className="text-xs text-slate-400">Target Location</label>
                 <button 
                  type="button" 
                  onClick={() => setIsAddingLocation(!isAddingLocation)}
                  className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center"
                 >
                   {isAddingLocation ? 'Cancel' : <><Plus size={10} className="mr-1"/> Add New</>}
                 </button>
              </div>
              {isAddingLocation ? (
                 <input 
                   type="text" 
                   placeholder="Enter new sector name..."
                   value={newLocationInput}
                   onChange={e => setNewLocationInput(e.target.value)}
                   className="w-full bg-slate-800 border border-slate-600 rounded p-1.5 text-sm focus:border-emerald-500 outline-none text-white"
                   required={isAddingLocation}
                 />
              ) : (
                <div className="text-sm font-bold text-white flex items-center">
                  <MapPin size={14} className="mr-2 text-slate-500"/> {selectedLocation}
                </div>
              )}
            </div>

            {/* Date/Time */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Date</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-2 top-2.5 text-slate-500"/>
                  <input 
                    type="date" 
                    value={dateInput}
                    onChange={e => setDateInput(e.target.value)}
                    className="w-full pl-8 bg-slate-900 border border-slate-700 rounded p-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Time</label>
                <input 
                  type="time" 
                  value={timeInput}
                  onChange={e => setTimeInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Temp (°C)</label>
                <input 
                  type="number" step="0.1"
                  value={tempInput} onChange={e => setTempInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Humidity (%)</label>
                <input 
                  type="number" step="1"
                  value={humidityInput} onChange={e => setHumidityInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Soil pH</label>
                <input 
                  type="number" step="0.1"
                  value={phInput} onChange={e => setPhInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">CO2 (ppm)</label>
                <input 
                  type="number" step="1"
                  value={co2Input} onChange={e => setCo2Input(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded transition-colors font-medium text-sm">
              Log Sensor Data
            </button>
          </form>
        </div>
      </div>

      {/* Data Datasheet Section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-800 border-b border-slate-700 flex items-center">
          <TableIcon className="mr-2 text-emerald-400" size={18} />
          <h3 className="font-semibold text-slate-200">Environmental Data Record</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-400">
            <thead className="text-xs text-slate-300 uppercase bg-slate-900/50">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Location</th>
                <th className="px-6 py-3">Temp</th>
                <th className="px-6 py-3">Humidity</th>
                <th className="px-6 py-3">pH</th>
                <th className="px-6 py-3">CO2</th>
                <th className="px-6 py-3">Bio-Index</th>
              </tr>
            </thead>
            <tbody>
              {history.slice().reverse().map((entry) => (
                <tr key={entry.id} className="border-b border-slate-700 hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4 font-mono">{entry.timestamp}</td>
                  <td className="px-6 py-4 text-emerald-300 font-medium">{entry.location}</td>
                  <td className="px-6 py-4">{entry.temperature}°C</td>
                  <td className="px-6 py-4">{entry.humidity}%</td>
                  <td className="px-6 py-4">{entry.soilPh}</td>
                  <td className="px-6 py-4">{entry.co2Level}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs ${entry.biodiversityIndex > 70 ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'}`}>
                      {entry.biodiversityIndex}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Prediction Panel */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Zap size={100} />
          </div>
          <h3 className="text-xl font-bold mb-4 flex items-center text-purple-400">
            <Zap className="mr-2" size={20} /> AI Regeneration Prediction
          </h3>
          
          {!aiReport ? (
            <div className="text-center py-8">
              <p className="text-slate-400 mb-4">Analyze current bio-markers for <strong>{selectedLocation}</strong>.</p>
              <button 
                onClick={runAiAnalysis}
                disabled={isAnalyzing}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-full flex items-center mx-auto transition-all"
              >
                {isAnalyzing ? <RefreshCw className="animate-spin mr-2" size={16} /> : <Zap className="mr-2" size={16} />}
                {isAnalyzing ? 'Analyzing...' : 'Run Nexus Analysis'}
              </button>
            </div>
          ) : (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-300">Regeneration Probability</span>
                <span className={`text-2xl font-bold ${aiReport.score > 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                  {aiReport.score}%
                </span>
              </div>
              <div className="w-full bg-slate-700 h-2 rounded-full mb-4">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${aiReport.score > 70 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                  style={{ width: `${aiReport.score}%` }}
                />
              </div>
              <p className="text-sm text-slate-300 mb-4 italic">"{aiReport.text}"</p>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Recommended Actions</h4>
              <ul className="space-y-2">
                {aiReport.actions.map((action, i) => (
                  <li key={i} className="text-sm flex items-start text-slate-300">
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                    {action}
                  </li>
                ))}
              </ul>
              <button onClick={() => setAiReport(null)} className="mt-4 text-xs text-purple-400 hover:text-purple-300 underline">Reset Analysis</button>
            </div>
          )}
        </div>

        {/* Visualization Panel */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-6 rounded-xl relative overflow-hidden min-h-[300px] flex flex-col">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Eye size={100} />
          </div>
          <h3 className="text-xl font-bold mb-4 flex items-center text-sky-400">
            <Eye className="mr-2" size={20} /> Future Vision (Nano Banana)
          </h3>

          {!visionImage ? (
             <div className="flex-1 flex flex-col items-center justify-center text-center">
              <p className="text-slate-400 mb-4 max-w-xs">Generate a photorealistic projection of {selectedLocation} 6 months post-restoration.</p>
              <button 
                onClick={runVisualizer}
                disabled={isVisualizing}
                className="px-6 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-full flex items-center transition-all"
              >
                {isVisualizing ? <RefreshCw className="animate-spin mr-2" size={16} /> : <Eye className="mr-2" size={16} />}
                {isVisualizing ? 'Generating Vision...' : 'Visualize Future'}
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="relative flex-1 rounded-lg overflow-hidden border border-slate-600 group">
                <img src={visionImage} alt="Future Vision" className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <p className="text-xs text-sky-200">Generated by Gemini 2.5 Flash Image</p>
                </div>
              </div>
              <button onClick={() => setVisionImage(null)} className="mt-4 text-xs text-sky-400 hover:text-sky-300 underline text-center">Clear Vision</button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};