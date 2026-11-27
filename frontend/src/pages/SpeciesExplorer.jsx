import React, { useState, useEffect } from 'react';
import { Compass, RefreshCw, Layers, Eye } from 'lucide-react';
import { getSpeciesList } from '../services/api';

export default function SpeciesExplorer() {
  const [species, setSpecies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchSpecies = async () => {
    try {
      setLoading(true);
      const data = await getSpeciesList();
      setSpecies(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpecies();
  }, []);

  const filtered = species.filter((s) =>
    s.species_name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800">
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <Compass className="w-6 h-6" />
          </span>
          Species & Taxonomic Explorer
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Catalog of wildlife species recognized by the trained YOLOv8 model along with field occurrence frequencies.
        </p>
      </div>

      {/* Filter */}
      <div className="flex justify-between items-center bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <input 
          type="text"
          placeholder="Filter species catalog..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-transparent border-none outline-none text-slate-200 text-sm w-72 placeholder-slate-500"
        />
        <span className="text-xs text-slate-400 font-mono">
          Showing {filtered.length} of {species.length} registered classes
        </span>
      </div>

      {/* Grid of Species */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" /> Reading model taxonomy...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((s) => (
            <div 
              key={s.class_id}
              className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 hover:border-emerald-500/40 transition group"
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-mono text-slate-500">ID #{s.class_id}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  s.observations_count > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                }`}>
                  {s.observations_count} sightings
                </span>
              </div>
              <h3 className="text-base font-bold text-white capitalize group-hover:text-emerald-300 transition">
                {s.species_name.replace(/_/g, ' ')}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                {s.observations_count > 0 
                  ? `Active in camera trap feeds with ${s.observations_count} confirmed observations.` 
                  : 'Class registered in model. No observations in historical database yet.'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
