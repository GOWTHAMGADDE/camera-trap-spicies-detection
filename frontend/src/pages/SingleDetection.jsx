import React, { useState } from 'react';
import { 
  UploadCloud, Image as ImageIcon, CheckCircle2, AlertTriangle, 
  Download, Sliders, Zap, Shield, Sparkles, Layers, RefreshCw
} from 'lucide-react';
import { detectSingleImage } from '../services/api';

export default function SingleDetection() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [confThreshold, setConfThreshold] = useState(0.25);
  const [iouThreshold, setIouThreshold] = useState(0.45);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    try {
      setLoading(true);
      setError(null);
      const data = await detectSingleImage(selectedFile, confThreshold, iouThreshold);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Inference execution failed. Check file format or model weights.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="glass-panel p-6 md:p-8 rounded-3xl border border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              Single-Image Taxonomic Identification
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Deep convolutional object localization, bounding box regression, and multi-animal detection.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Controls & Hyperparameters */}
        <div className="space-y-6">
          {/* File Upload Dropzone */}
          <div 
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-6 text-center transition cursor-pointer flex flex-col items-center justify-center min-h-[220px] ${
              selectedFile ? 'border-emerald-500/60 bg-emerald-950/20' : 'border-slate-800 glass-panel hover:border-slate-600'
            }`}
            onClick={() => document.getElementById('single-file-upload').click()}
          >
            <input 
              id="single-file-upload" 
              type="file" 
              accept=".jpg,.jpeg,.png,.webp" 
              className="hidden" 
              onChange={handleFileChange} 
            />
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              selectedFile ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
            }`}>
              <UploadCloud className="w-7 h-7" />
            </div>

            {selectedFile ? (
              <div>
                <p className="font-bold text-white text-sm truncate max-w-[220px]">{selectedFile.name}</p>
                <p className="text-xs text-slate-400 mt-1 font-mono">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                <span className="inline-block mt-3 px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
                  Ready for Analysis
                </span>
              </div>
            ) : (
              <div>
                <p className="font-bold text-slate-200 text-sm">Upload Camera Trap Photo</p>
                <p className="text-xs text-slate-400 mt-1">Drag and drop, or click to browse</p>
                <p className="text-[10px] text-slate-500 mt-2">JPG, PNG, WEBP (Up to 25MB)</p>
              </div>
            )}
          </div>

          {/* Model Hyperparameters Slider Box */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-5">
            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Inference Hyperparameters</span>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
                <span>Confidence Threshold</span>
                <span className="font-mono font-bold text-emerald-400">{(confThreshold * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" 
                min="0.10" 
                max="0.95" 
                step="0.05"
                value={confThreshold}
                onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">Filters out predictions below this detection confidence score.</p>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
                <span>NMS IoU Threshold</span>
                <span className="font-mono font-bold text-emerald-400">{(iouThreshold * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" 
                min="0.20" 
                max="0.80" 
                step="0.05"
                value={iouThreshold}
                onChange={(e) => setIouThreshold(parseFloat(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">Non-maximum suppression box overlap suppression parameter.</p>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || loading}
              className={`w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-xl ${
                !selectedFile || loading
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:opacity-95 text-white shadow-emerald-950/60 hover:scale-[1.01]'
              }`}
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  Running Neural Forward Pass...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" /> Run YOLOv8 Model
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="p-4 glass-panel border border-red-500/30 rounded-2xl text-red-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Output Visualizer & Coordinates Canvas */}
        <div className="lg:col-span-2">
          <div className="glass-panel p-6 md:p-8 rounded-3xl border border-slate-800/80 min-h-[500px] flex flex-col justify-center">
            {result ? (
              <div className="w-full space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-bold text-white text-base">
                      {result.total_detections} {result.total_detections === 1 ? 'Animal' : 'Animals'} Identified
                    </h3>
                  </div>
                  <a
                    href={result.annotated_image_url}
                    download={`annotated_${result.filename}`}
                    className="flex items-center gap-2 px-3.5 py-2 glass-panel hover:bg-slate-800 rounded-xl text-emerald-400 text-xs font-bold border border-emerald-500/30 transition"
                  >
                    <Download className="w-4 h-4" /> Save Annotated Image
                  </a>
                </div>

                {/* Annotated Output Viewer */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-black max-h-[500px] flex items-center justify-center shadow-2xl">
                  <img 
                    src={result.annotated_image_url} 
                    alt="Annotated Inference" 
                    className="w-full h-auto max-h-[500px] object-contain"
                  />
                </div>

                {/* Detections Spatial Coordinate Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4 rounded-l-xl">Species</th>
                        <th className="py-3 px-4">Prediction Confidence</th>
                        <th className="py-3 px-4">Bounding Box (x1, y1, x2, y2)</th>
                        <th className="py-3 px-4 rounded-r-xl">Taxon Class ID</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {result.detections.map((det, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          <td className="py-3 px-4 font-bold text-emerald-300 capitalize text-sm">
                            {det.species}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-amber-400">
                            {(det.confidence * 100).toFixed(1)}%
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                            [{det.bbox.x1}, {det.bbox.y1}, {det.bbox.x2}, {det.bbox.y2}]
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400">
                            Class #{det.class_id}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center text-xs text-slate-500 font-mono pt-2 border-t border-slate-800">
                  <span>Status: Completed</span>
                  <span>Latency: {result.processing_duration_ms} ms</span>
                </div>
              </div>
            ) : previewUrl ? (
              <div className="w-full text-center space-y-4">
                <span className="text-xs text-slate-400 font-medium">Original Image Preview (Pending Analysis)</span>
                <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-black max-h-[460px] flex items-center justify-center">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-auto max-h-[460px] object-contain opacity-80"
                  />
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 space-y-3 py-12">
                <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-600">
                  <ImageIcon className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-slate-300">No Image Loaded</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Drag and drop a camera trap photograph on the left panel to execute real-time YOLOv8 wildlife inference.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
