import React, { useState, useEffect } from 'react';
import { BarChart2, Download, TrendingUp, PieChart as PieIcon, RefreshCw } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { getStatistics, getExportCsvUrl } from '../services/api';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6'];

export default function AnalyticsReports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const speciesDist = stats?.species_distribution || [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/80 p-6 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <BarChart2 className="w-6 h-6" />
            </span>
            Analytics, Population Distributions & Reports
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Statistical summaries, taxonomic frequency charts, and automated scientific CSV observation exports.
          </p>
        </div>
        <a
          href={getExportCsvUrl()}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-white text-xs font-bold shadow-lg shadow-emerald-950 transition"
        >
          <Download className="w-4 h-4" /> Download Field Observation CSV
        </a>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" /> Compiling reports...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md">
              <h3 className="text-base font-bold text-white mb-1">Observation Counts by Species</h3>
              <p className="text-xs text-slate-400 mb-6">Total spatial bounding box sightings per class</p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={speciesDist}>
                    <XAxis dataKey="species_name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    />
                    <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md">
              <h3 className="text-base font-bold text-white mb-1">Average Model Confidence by Taxa</h3>
              <p className="text-xs text-slate-400 mb-6">Mean confidence level across verified instances</p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={speciesDist}>
                    <XAxis dataKey="species_name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[0, 1]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      formatter={(val) => `${(val * 100).toFixed(1)}%`}
                    />
                    <Bar dataKey="average_confidence" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Observations Table */}
          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md">
            <h3 className="text-base font-bold text-white mb-4">Taxonomic Distribution Summary</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800 text-slate-400 uppercase">
                  <tr>
                    <th className="py-3 px-4 rounded-l-lg">Class ID</th>
                    <th className="py-3 px-4">Taxon Name</th>
                    <th className="py-3 px-4">Total Observations</th>
                    <th className="py-3 px-4 rounded-r-lg">Mean Prediction Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {speciesDist.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono text-slate-400">#{item.class_id}</td>
                      <td className="py-3 px-4 font-bold text-white capitalize">{item.species_name}</td>
                      <td className="py-3 px-4 text-emerald-400 font-bold">{item.count}</td>
                      <td className="py-3 px-4 text-amber-400 font-mono font-bold">
                        {(item.average_confidence * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
