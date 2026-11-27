import React, { useState } from 'react';
import { 
  Camera, Zap, Layers, History, Compass, BarChart2, BookOpen, Menu, X, 
  Activity, Sparkles, ChevronRight
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import SingleDetection from './pages/SingleDetection';
import BatchAnalysis from './pages/BatchAnalysis';
import DetectionHistory from './pages/DetectionHistory';
import SpeciesExplorer from './pages/SpeciesExplorer';
import AnalyticsReports from './pages/AnalyticsReports';
import AboutProject from './pages/AboutProject';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Camera, badge: 'Live' },
    { id: 'detect', label: 'Single Detection', icon: Zap },
    { id: 'batch', label: 'Batch Ingestion', icon: Layers },
    { id: 'history', label: 'Observation Logs', icon: History },
    { id: 'species', label: 'Taxa Explorer', icon: Compass },
    { id: 'reports', label: 'Analytics', icon: BarChart2 },
    { id: 'about', label: 'Methodology', icon: BookOpen },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentPage} />;
      case 'detect':
        return <SingleDetection />;
      case 'batch':
        return <BatchAnalysis />;
      case 'history':
        return <DetectionHistory />;
      case 'species':
        return <SpeciesExplorer />;
      case 'reports':
        return <AnalyticsReports />;
      case 'about':
        return <AboutProject />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070d18] text-slate-100 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo & Telemetry Tag */}
            <div 
              className="flex items-center gap-3.5 cursor-pointer group"
              onClick={() => setCurrentPage('dashboard')}
            >
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 p-[1.5px] shadow-lg shadow-emerald-950/60 transition group-hover:shadow-emerald-500/25">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                    <Camera className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition duration-200" />
                  </div>
                </div>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-950 animate-ping" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-950" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                    CTSD
                  </span>
                  <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                    v1.0 YOLOv8
                  </span>
                </div>
                <span className="text-[11px] block font-medium text-slate-400 group-hover:text-emerald-400/80 transition">
                  Camera Trap Species Detection
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center p-1.5 glass-panel rounded-2xl border border-slate-800/60">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-950'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Status Badge & Quick Action */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-slate-400">Model Engine:</span>
                <span className="font-mono font-semibold text-emerald-400">Online</span>
              </div>

              <button
                onClick={() => setCurrentPage('detect')}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-950 transition-all hover:scale-[1.02]"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Upload & Detect</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-800 glass-panel px-4 pt-3 pb-4 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-emerald-400" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {renderPage()}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 bg-slate-950/70 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-300">CTSD Wildlife Monitoring</span>
            <span>•</span>
            <span>Final-Year Engineering Capstone</span>
          </div>
          <div className="flex items-center gap-6 font-mono text-[11px] text-slate-400">
            <span>Ultralytics YOLOv8</span>
            <span>FastAPI REST</span>
            <span>PyTorch CUDA</span>
            <span>React Vite</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
