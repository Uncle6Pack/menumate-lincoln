import React, { useState, useMemo } from 'react';
import { 
  MapPin, Search, ShieldCheck, ExternalLink, 
  AlertTriangle, CheckCircle2, Info, ChevronRight, 
  Navigation, FileText, Globe, Database, CheckSquare, Square
} from 'lucide-react';

const DIETARY_FILTERS = ["Gluten-Free", "Celiac-Safe", "Vegan", "Halal", "Kosher"];
const ALLERGEN_FILTERS = [
  "Milk (Dairy)", "Eggs", "Fish", "Crustacean Shellfish", 
  "Tree Nuts", "Peanuts", "Wheat", "Soybeans"
];

const LOCAL_DATABASE_FALLBACK = [
  {
    "id": "1",
    "name": "FireWorks Restaurant",
    "address": "5750 S 86th St, Lincoln, NE 68526",
    "website": "https://fireworksrestaurant.com/",
    "evidence": "Dedicated gluten-free menu (PDF)",
    "evidence_url": "https://fireworksrestaurant.com/wp-content/uploads/2026/02/FW-Gluten-Free-Menu_2.2026.pdf",
    "excerpt": "GLUTEN-FREE MENU … Request the notated GF modification when ordering.",
    "cross_contact": "Menu notes fryer oil is not exclusively used for GF foods.",
    "confidence": "High",
    "last_checked": "2026-02-18",
    "coords": { "lat": 40.7512, "lng": -96.6021 },
    "allergens": ["Gluten-Free", "Soybeans", "Milk (Dairy)"]
  },
  {
    "id": "2",
    "name": "Lazlo’s Brewery & Grill (Haymarket)",
    "address": "210 N 7th St, Lincoln, NE 68508",
    "website": "https://lazlosbreweryandgrill.com/",
    "evidence": "Gluten-free menu (PDF) + allergen guidance",
    "evidence_url": "https://lazlosbreweryandgrill.com/wp-content/uploads/2025/09/Gulten-Free-Lazlos-Menu_9.2025.pdf",
    "excerpt": "gluten-free foods… Substitute an Udi’s Gluten-Free bun…",
    "cross_contact": "Allergen doc warns shared prep areas / fryer oil; no guarantee items are allergen-free.",
    "confidence": "High",
    "last_checked": "2026-02-18",
    "coords": { "lat": 40.8164, "lng": -96.7088 },
    "allergens": ["Gluten-Free", "Tree Nuts", "Peanuts"]
  },
  {
    "id": "3",
    "name": "UNL Dining – Moxie’s Café",
    "address": "Inside Selleck Food Court, UNL",
    "website": "https://dining.unl.edu/",
    "evidence": "Entirely gluten-free menu / environment",
    "evidence_url": "https://dining.unl.edu/moxies-gluten-free-cafe/",
    "excerpt": "gluten-free environment hosting an entirely gluten-free menu.",
    "cross_contact": "Zero risk; positive air pressure and no outside food allowed.",
    "confidence": "High",
    "last_checked": "2026-02-18",
    "coords": { "lat": 40.8175, "lng": -96.7001 },
    "allergens": ["Gluten-Free", "Celiac-Safe", "Milk (Dairy)", "Eggs", "Fish", "Crustacean Shellfish", "Tree Nuts", "Peanuts", "Wheat", "Soybeans"]
  },
  {
    "id": "4",
    "name": "Toast",
    "address": "7000 Pioneers Blvd, Lincoln, NE 68506",
    "website": "https://www.toastlnk.com/",
    "evidence": "Online menu flags GF/Vegan",
    "evidence_url": "https://www.toastlnk.com/menu",
    "excerpt": "Gluten-free/Vegan bun available by request",
    "cross_contact": "Online notes state items may share fryer oil.",
    "confidence": "Medium",
    "last_checked": "2026-02-18",
    "coords": { "lat": 40.7765, "lng": -96.6212 },
    "allergens": ["Gluten-Free", "Vegan", "Halal"]
  }
];

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lat2) return 0;
  const R = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round((R * c) * 10) / 10;
};

function CheckboxItem({ label, isSelected, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-semibold ${
        isSelected 
          ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
          : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
      }`}
    >
      {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-300" />}
      {label}
    </button>
  );
}

export default function App() {
  const [userLoc] = useState({ lat: 40.8136, lng: -96.7026 });
  const [radius, setRadius] = useState(10);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState(["Gluten-Free"]);
  
  const rawData = LOCAL_DATABASE_FALLBACK;

  const filtered = useMemo(() => {
    return (rawData || []).map(r => ({
      ...r,
      dist: calculateDistance(userLoc.lat, userLoc.lng, r.coords?.lat, r.coords?.lng)
    }))
    .filter(r => {
      const withinDist = r.dist <= radius;
      const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filters.length === 0 || filters.every(f => r.allergens?.includes(f));
      return withinDist && matchesSearch && matchesFilter;
    })
    .sort((a, b) => a.dist - b.dist);
  }, [radius, search, filters, rawData, userLoc]);

  const toggleFilter = (f) => {
    setFilters(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 font-sans selection:bg-blue-100">
      <div className="bg-gradient-to-br from-blue-700 to-indigo-900 text-white p-6 rounded-b-[2.5rem] shadow-xl">
        <div className="max-w-xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight leading-none">MenuMate</h1>
                <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1">Lincoln, NE Explorer</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-200 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search for a safe restaurant..." 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 text-white placeholder:text-blue-100 border border-white/20 backdrop-blur-md outline-none focus:ring-2 focus:ring-white/50 transition-all shadow-inner" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
        </div>
      </div>

      <main className="max-w-xl mx-auto p-4 -mt-6 space-y-4">
        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-white">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] flex items-center gap-2">
              <Navigation className="w-4 h-4 text-blue-500" /> Max Distance
            </span>
            <span className="text-blue-600 font-black text-lg">{radius} <span className="text-xs font-medium">mi</span></span>
          </div>
          <input 
            type="range" min="1" max="25" step="1"
            value={radius} 
            onChange={(e) => setRadius(parseInt(e.target.value))} 
            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none accent-blue-600 cursor-pointer" 
          />
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dietary Needs</h4>
            <div className="flex flex-wrap gap-2">
              {DIETARY_FILTERS.map(f => (
                <CheckboxItem key={f} label={f} isSelected={filters.includes(f)} onClick={() => toggleFilter(f)} />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Allergen-Safe Options</h4>
            <div className="grid grid-cols-2 gap-2">
              {ALLERGEN_FILTERS.map(f => (
                <CheckboxItem key={f} label={f} isSelected={filters.includes(f)} onClick={() => toggleFilter(f)} />
              ))}
            </div>
          </div>
        </div>

        <div className="px-2 flex items-center justify-between">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {filtered.length} Results Found
          </span>
          {filters.length > 0 && (
            <button onClick={() => setFilters([])} className="text-[10px] font-bold text-blue-600 uppercase">Clear All</button>
          )}
        </div>

        <div className="space-y-4">
          {filtered.length > 0 ? filtered.map(res => (
            <div key={res.id} onClick={() => setSelected(res)} className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all group">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-bold text-lg group-hover:text-blue-600 transition-colors leading-tight">{res.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-slate-400 text-[11px] font-medium flex items-center gap-1"><MapPin className="w-3 h-3" /> {res.address.split(',')[0]}</p>
                    <div className="w-1 h-1 rounded-full bg-slate-200" />
                    <p className="text-blue-500 text-[11px] font-bold">{res.dist} mi</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border-2 ${res.confidence === 'High' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                  {res.confidence} Confidence
                </span>
              </div>
              {res.cross_contact && (
                <div className="flex items-center gap-2 bg-amber-50/50 p-2 rounded-xl border border-amber-100 mb-4 text-[10px] text-amber-800 font-medium truncate">
                  <AlertTriangle className="w-3 h-3 text-amber-600 flex-shrink-0" /> {res.cross_contact}
                </div>
              )}
              <div className="flex justify-between items-center">
                <div className="flex flex-wrap gap-1.5 max-w-[80%]">
                  {res.allergens?.slice(0, 3).map(a => (
                    <span key={a} className="bg-blue-50 text-blue-600 text-[9px] px-2.5 py-1 rounded-lg font-black border border-blue-100 uppercase tracking-tighter">{a}</span>
                  ))}
                  {res.allergens?.length > 3 && <span className="text-[9px] font-bold text-slate-300">+{res.allergens.length - 3}</span>}
                </div>
                <ChevronRight className="w-3 h-3 text-slate-300" />
              </div>
            </div>
          )) : (
            <div className="bg-white rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-200">
              <Database className="w-8 h-8 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-medium">No matches found for these safety requirements.</p>
            </div>
          )}
        </div>
      </main>

      {selected && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-[3.5rem] sm:rounded-[3rem] p-8 relative max-h-[92vh] overflow-y-auto">
            <button onClick={() => setSelected(null)} className="absolute right-8 top-8 bg-slate-100 p-2.5 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">✕</button>
            <h2 className="text-3xl font-black mb-1 text-slate-800 leading-tight">{selected.name}</h2>
            <p className="text-slate-400 text-sm mb-8"><MapPin className="w-4 h-4 inline mr-1" />{selected.address}</p>
            <div className="space-y-6">
              <section className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Evidence</h4>
                <p className="text-sm font-bold mb-4 text-slate-700">{selected.evidence}</p>
                <p className="text-sm italic text-slate-500 border-l-4 border-blue-400 pl-4 py-1">"{selected.excerpt}"</p>
              </section>
              {selected.cross_contact && (
                <section className="bg-amber-50 p-6 rounded-[2.5rem] border border-amber-100">
                  <h4 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-3">Prep Notes</h4>
                  <p className="text-sm text-amber-900 font-medium">{selected.cross_contact}</p>
                </section>
              )}
              <div className="grid grid-cols-2 gap-3 pt-4">
                <a href={selected.evidence_url} target="_blank" className="flex items-center justify-center gap-2 bg-blue-600 text-white py-5 rounded-[2rem] font-black shadow-xl">
                  <FileText className="w-5 h-5" /> Menu PDF
                </a>
                <a href={selected.website} target="_blank" className="flex items-center justify-center gap-2 bg-slate-900 text-white py-5 rounded-[2rem] font-black shadow-xl">
                  <Globe className="w-5 h-5" /> Website
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}