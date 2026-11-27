import React from 'react';
import { BookOpen, ShieldCheck, Cpu, Database, CheckCircle2 } from 'lucide-react';

export default function AboutProject() {
  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Title */}
      <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800">
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <BookOpen className="w-6 h-6" />
          </span>
          About CTSD – Camera Trap Species Detection
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Final-Year Engineering Capstone Project: Automated Computer Vision Platform for Wildlife Ecology & Conservation.
        </p>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Problem Statement
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Remote camera traps record millions of photos across global conservation reserves. Over 70% of collected frames either contain no wildlife (false triggers from foliage/wind) or require tedious, manual taxonomic labeling by certified biologists. Manual triage delays ecological intervention, limits scalability, and introduces human fatigue errors.
          </p>
        </div>

        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-400" /> Proposed Methodology
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            CTSD deploys an optimized single-stage YOLOv8 convolutional neural network architecture. By treating species identification as a joint spatial localization and classification task, CTSD accurately isolates multiple animal instances per capture frame, filters out low-confidence false positives, and records time-series observation telemetry into a structured database.
          </p>
        </div>
      </div>

      {/* System Architecture Section */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-purple-400" /> System Architecture & Technology Stack
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <span className="font-bold text-emerald-400 text-sm">Computer Vision</span>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• Ultralytics YOLOv8</li>
              <li>• PyTorch CUDA / CPU Fallback</li>
              <li>• OpenCV (cv2) Annotation</li>
              <li>• Automated Data Augmentation</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <span className="font-bold text-blue-400 text-sm">Backend Engine</span>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• FastAPI Asynchronous Web Framework</li>
              <li>• SQLAlchemy 2.0 ORM</li>
              <li>• SQLite (PostgreSQL migration ready)</li>
              <li>• Pydantic V2 Type Safety</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <span className="font-bold text-amber-400 text-sm">Frontend Dashboard</span>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• React 18 + Vite Bundler</li>
              <li>• Tailwind CSS Modern Theme</li>
              <li>• Recharts Interactive Telemetry</li>
              <li>• Lucide High-Fidelity Icons</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Academic Highlights */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-3">
        <h2 className="text-base font-bold text-white">Capstone Evaluation & Verification Highlights</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Dynamic Model Class Mapping: Avoids hardcoding animal names; reads directly from model metadata.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Multi-Animal Spatial Separation: Handles overlapping or grouped wildlife instances per capture.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Batch Fault Tolerance: Per-image try-catch blocks preserve successful images even if one file is corrupt.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Independent Metric Verification: Supports mAP@0.5 and mAP@0.5:0.95 evaluation on test partitions.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
