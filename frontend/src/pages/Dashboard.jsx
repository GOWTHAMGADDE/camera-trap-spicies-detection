import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { 
  Camera, Eye, Layers, Activity, TrendingUp, AlertCircle, RefreshCw, 
  ArrowUpRight, Sparkles, Shield, Cpu, Clock, CheckCircle2
} from 'lucide-react';
import { getStatistics } from '../services/api';

const COLORS = ['#10B981', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#14B8A6'];

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      setError('Backend service connection error. Please ensure the FastAPI backend is listening on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
          <Camera className="w-6 h-6 text-emerald-400 absolute inset-0 m-auto" />
        </div>
        <p className="text-slate-400 font-medium text-sm tracking-wide">Syncing wildlife camera telemetry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 glass-panel border border-red-500/30 rounded-3xl max-w-xl mx-auto my-12 text-center shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7 text-red-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Service Offline</h3>
        <p className="text-slate-400 text-sm mb-6 leading-relaxed">{error}</p>
        <button
          onClick={fetchStats}
          className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-xl text-white font-semibold text-xs transition shadow-lg"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const {
    total_images_analyzed = 0,
    total_animals_detected = 0,
    total_unique_species = 0,
    average_confidence = 0,
    species_distribution = [],
    recent_detections = []
  } = stats || {};

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden glass-panel-glow p-8 md:p-10 rounded-3xl border border-emerald-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real-Time Autonomous Ecological Intelligence</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Wildlife Camera Trap Species Identification
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Automated multi-taxa detection, spatial bounding box regression, and population dynamics monitoring powered by fine-tuned YOLOv8.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button 
              onClick={fetchStats}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-3 glass-panel rounded-xl text-slate-300 hover:text-white hover:border-slate-700 text-xs font-semibold transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button 
              onClick={() => onNavigate('detect')}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:opacity-95 rounded-xl text-white text-xs font-bold shadow-lg shadow-emerald-950 transition hover:scale-[1.02]"
            >
              <Eye className="w-4 h-4" /> Run Single Inference
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1 */}
        <div className="glass-panel glass-card-hover p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Captured Images</span>
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition">
              <Camera className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{total_images_analyzed}</div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <span className="text-blue-400 font-semibold font-mono">100%</span> processed through neural pipeline
          </p>
        </div>

        {/* Card 2 */}
        <div className="glass-panel glass-card-hover p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Animals Detected</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition">
              <Eye className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 tracking-tight glow-text-emerald">
            {total_animals_detected}
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <span className="text-emerald-400 font-semibold font-mono">Bbox</span> spatial instances extracted
          </p>
        </div>

        {/* Card 3 */}
        <div className="glass-panel glass-card-hover p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Distinct Taxa</span>
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-purple-400 tracking-tight">{total_unique_species}</div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <span className="text-purple-400 font-semibold font-mono">Multi-class</span> taxonomy detected
          </p>
        </div>

        {/* Card 4 */}
        <div className="glass-panel glass-card-hover p-6 rounded-3xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Mean Confidence</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-amber-400 tracking-tight">
            {total_animals_detected > 0 ? `${(average_confidence * 100).toFixed(1)}%` : 'N/A'}
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <span className="text-amber-400 font-semibold font-mono">mAP</span> confidence threshold filtered
          </p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Bar Chart */}
        <div className="lg:col-span-2 glass-panel p-6 md:p-8 rounded-3xl border border-slate-800/80">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Species Observation Frequency
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Total verified bounding box instances categorized by species</p>
            </div>
          </div>

          {species_distribution.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={species_distribution.slice(0, 8)}>
                  <XAxis dataKey="species_name" stroke="#475569" fontSize={11} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#1e293b', 
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)'
                    }}
                    itemStyle={{ color: '#10b981', fontWeight: 600 }}
                  />
                  <Bar dataKey="count" fill="url(#emeraldGradient)" radius={[8, 8, 2, 2]} />
                  <defs>
                    <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.3} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center text-slate-500 text-xs">
              <Camera className="w-10 h-10 mb-2 opacity-30" />
              <span>Awaiting capture detections to plot distribution.</span>
            </div>
          )}
        </div>

        {/* Donut Chart */}
        <div className="glass-panel p-6 md:p-8 rounded-3xl border border-slate-800/80">
          <h2 className="text-lg font-bold text-white tracking-tight">Taxa Relative Share</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-6">Percentage breakdown of observed wildlife</p>

          {species_distribution.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={species_distribution.slice(0, 5)}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="species_name"
                  >
                    {species_distribution.slice(0, 5).map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#1e293b', 
                      borderRadius: '12px' 
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
              No sightings recorded yet
            </div>
          )}
        </div>
      </div>

      {/* Recent Detections Stream */}
      <div className="glass-panel p-6 md:p-8 rounded-3xl border border-slate-800/80">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Live Camera Feed Detections</h2>
            <p className="text-xs text-slate-400 mt-0.5">Most recent camera-trap events analyzed by the model</p>
          </div>
          <button 
            onClick={() => onNavigate('history')}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            <span>View Full Archive</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recent_detections.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800/80 pb-3">
                <tr>
                  <th className="py-3 px-4">Capture Preview</th>
                  <th className="py-3 px-4">Image Source</th>
                  <th className="py-3 px-4">Animals</th>
                  <th className="py-3 px-4">Identified Species</th>
                  <th className="py-3 px-4">Inference Latency</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {recent_detections.map((det) => (
                  <tr key={det.id} className="hover:bg-slate-800/20 transition">
                    <td className="py-3 px-4">
                      {det.annotated_image_url ? (
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-700/60 shadow-md">
                          <img 
                            src={det.annotated_image_url} 
                            alt={det.filename} 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500">
                          <Camera className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{det.filename}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[11px] font-bold">
                        {det.total_detections} {det.total_detections === 1 ? 'animal' : 'animals'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {det.detections && det.detections.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {det.detections.map((d, i) => (
                            <span key={i} className="px-2 py-0.5 bg-slate-800/70 border border-slate-700/60 rounded-md text-[11px] text-slate-200 capitalize">
                              {d.species} <span className="text-emerald-400 font-mono font-bold">{(d.confidence * 100).toFixed(0)}%</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px]">No fauna detected</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">{det.processing_duration_ms} ms</td>
                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                      {det.upload_timestamp ? new Date(det.upload_timestamp).toLocaleTimeString() : 'Recent'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 text-slate-500 text-xs">
            No capture events recorded yet. Upload an image to start analyzing.
          </div>
        )}
      </div>
    </div>
  );
}
