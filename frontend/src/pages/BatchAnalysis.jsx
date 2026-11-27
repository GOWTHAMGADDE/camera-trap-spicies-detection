import React, { useState } from 'react';
import { Layers, UploadCloud, CheckCircle2, XCircle, AlertCircle, Eye, Download } from 'lucide-react';
import { detectBatchImages } from '../services/api';

export default function BatchAnalysis() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [confThreshold, setConfThreshold] = useState(0.25);
  const [loading, setLoading] = useState(false);
  const [batchResult, setBatchResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setSelectedFiles(files);
      setBatchResult(null);
      setError(null);
    }
  };

  const handleRunBatch = async () => {
    if (selectedFiles.length === 0) return;

    try {
      setLoading(true);
      setError(null);
      const data = await detectBatchImages(selectedFiles, confThreshold);
      setBatchResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Batch analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800">
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <Layers className="w-6 h-6" />
          </span>
          Batch Wildlife Analysis Engine
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Perform batch processing over multiple camera trap captures from SD cards. Individual failures do not interrupt successful detections.
        </p>
      </div>

      {/* Control Strip */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <label className="flex items-center gap-3 px-5 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl cursor-pointer text-sm font-semibold text-white transition">
            <UploadCloud className="w-5 h-5 text-emerald-400" />
            <span>Select Multiple Images ({selectedFiles.length} selected)</span>
            <input 
              type="file" 
              multiple 
              accept=".jpg,.jpeg,.png,.webp" 
              className="hidden" 
              onChange={handleFilesChange} 
            />
          </label>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Min Conf:</span>
              <span className="text-xs font-mono font-bold text-emerald-400">{(confThreshold * 100).toFixed(0)}%</span>
              <input 
                type="range" 
                min="0.1" 
                max="0.9" 
                step="0.05" 
                value={confThreshold}
                onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
                className="w-24 accent-emerald-500"
              />
            </div>

            <button
              onClick={handleRunBatch}
              disabled={selectedFiles.length === 0 || loading}
              className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition ${
                selectedFiles.length === 0 || loading
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing {selectedFiles.length} Images...
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" /> Process Batch
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-950/40 border border-red-800 rounded-xl text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}
      </div>

      {/* Batch Summary & Table */}
      {batchResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-center">
              <span className="text-xs text-slate-400">Total Uploaded</span>
              <div className="text-2xl font-bold text-white mt-1">{batchResult.total_files}</div>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-center">
              <span className="text-xs text-slate-400">Processed Successfully</span>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{batchResult.successful}</div>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-center">
              <span className="text-xs text-slate-400">Failures / Errors</span>
              <div className="text-2xl font-bold text-red-400 mt-1">{batchResult.failed}</div>
            </div>
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-center">
              <span className="text-xs text-slate-400">Animals Detected</span>
              <div className="text-2xl font-bold text-purple-400 mt-1">{batchResult.total_animals_detected}</div>
            </div>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md">
            <h3 className="text-lg font-bold text-white mb-4">Detailed Batch File Results</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800 text-slate-400 uppercase">
                  <tr>
                    <th className="py-3 px-4 rounded-l-lg">Visual</th>
                    <th className="py-3 px-4">Filename</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Animals</th>
                    <th className="py-3 px-4">Identified Species</th>
                    <th className="py-3 px-4 rounded-r-lg">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {batchResult.results.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        {r.annotated_image_url ? (
                          <img 
                            src={r.annotated_image_url} 
                            alt={r.filename} 
                            className="w-12 h-12 object-cover rounded-lg border border-slate-700" 
                          />
                        ) : (
                          <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-slate-600">
                            -
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-200">{r.filename}</td>
                      <td className="py-3 px-4">
                        {r.status === 'success' ? (
                          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Success
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-red-400 font-semibold">
                            <XCircle className="w-4 h-4" /> {r.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold text-white">{r.total_detections}</td>
                      <td className="py-3 px-4">
                        {r.detections && r.detections.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {r.detections.map((d, dIdx) => (
                              <span key={dIdx} className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 capitalize">
                                {d.species} ({(d.confidence * 100).toFixed(0)}%)
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500">None</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400">{r.processing_duration_ms} ms</td>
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
