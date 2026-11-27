import React, { useState, useEffect } from 'react';
import { History, Search, Filter, Eye, RefreshCw, Calendar, Download } from 'lucide-react';
import { getDetectionsHistory, getExportCsvUrl } from '../services/api';

export default function DetectionHistory() {
  const [history, setHistory] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await getDetectionsHistory(0, 100);
      setHistory(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredItems = history.filter((item) => {
    const filenameMatch = item.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const speciesMatch = item.detections?.some((d) =>
      d.species.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return filenameMatch || speciesMatch;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/80 p-6 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <History className="w-6 h-6" />
            </span>
            Detection History & Archival Records
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Persisted camera-trap image repository with spatial coordinates, bounding box previews, and export controls.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={getExportCsvUrl()}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-emerald-400 text-xs font-bold transition"
          >
            <Download className="w-4 h-4" /> Export CSV
          </a>
          <button 
            onClick={fetchHistory}
            className="flex items-center gap-2 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 text-xs font-semibold transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <Search className="w-5 h-5 text-slate-500" />
        <input 
          type="text"
          placeholder="Filter observations by filename or species name (e.g. 'tiger', 'deer')..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-slate-200 text-sm w-full placeholder-slate-500"
        />
      </div>

      {/* Records Table */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md">
        {loading ? (
          <div className="py-12 text-center text-slate-400 flex items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" /> Loading archive...
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800 text-slate-400 uppercase">
                <tr>
                  <th className="py-3 px-4 rounded-l-lg">ID</th>
                  <th className="py-3 px-4">Preview</th>
                  <th className="py-3 px-4">Filename</th>
                  <th className="py-3 px-4">Fauna Count</th>
                  <th className="py-3 px-4">Identified Species</th>
                  <th className="py-3 px-4">Captured At</th>
                  <th className="py-3 px-4 rounded-r-lg text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-slate-500">#{item.id}</td>
                    <td className="py-3 px-4">
                      {item.annotated_image_url ? (
                        <img 
                          src={item.annotated_image_url} 
                          alt={item.filename} 
                          className="w-12 h-12 object-cover rounded-lg border border-slate-700" 
                        />
                      ) : (
                        <div className="w-12 h-12 bg-slate-800 rounded-lg" />
                      )}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-200">{item.filename}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-full font-bold">
                        {item.total_detections}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {item.detections?.map((d, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 capitalize">
                            {d.species} ({(d.confidence * 100).toFixed(0)}%)
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {item.upload_timestamp ? new Date(item.upload_timestamp).toLocaleString() : '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-emerald-600 hover:text-white rounded-lg text-emerald-400 font-semibold border border-slate-700 transition"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            No detection records match your query.
          </div>
        )}
      </div>

      {/* Detailed Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Detection Record #{selectedItem.id}</h3>
              <button 
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-white text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-[400px]">
              <img 
                src={selectedItem.annotated_image_url} 
                alt={selectedItem.filename} 
                className="w-full h-auto max-h-[400px] object-contain"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs text-slate-400">Filename: <span className="text-white font-mono">{selectedItem.filename}</span></p>
              <p className="text-xs text-slate-400">Latency: <span className="text-emerald-400 font-mono">{selectedItem.processing_duration_ms} ms</span></p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-2">Observations ({selectedItem.detections?.length || 0})</h4>
              <div className="space-y-2">
                {selectedItem.detections?.map((d, i) => (
                  <div key={i} className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-emerald-300 capitalize text-sm">{d.species}</span>
                      <span className="text-slate-400 ml-2">(Class #{d.class_id})</span>
                      <div className="text-slate-400 font-mono text-[11px] mt-1">
                        Bounding Box: [{d.bbox?.x1}, {d.bbox?.y1}, {d.bbox?.x2}, {d.bbox?.y2}]
                      </div>
                    </div>
                    <span className="font-mono font-bold text-amber-400 text-sm">
                      {(d.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
