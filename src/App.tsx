import { useState, useCallback } from 'react';
import Map, { Location } from './components/Map';
import Chat from './components/Chat';
import { Compass, Activity, Zap, Map as MapIcon, Menu, Settings } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]); // Default to NYC
  const [mapZoom, setMapZoom] = useState<number>(12);

  const handleLocationFound = useCallback((newLocations: Location[]) => {
    setLocations(newLocations);
  }, []);

  const handleCenterChange = useCallback((center: [number, number], zoom: number) => {
    setMapCenter(center);
    setMapZoom(zoom);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-surface text-white overflow-hidden font-sans">
      {/* Top Bar */}
      <header className="fixed top-0 w-full z-50 bg-surface/60 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden border border-white/10">
            <img 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4PUX4MoAM9Fc7tX-0lUwbmxzHhnxWAByj3ovb7-4ARFR1seydax95OzpZcaZJ7-JFSUWtbxYcNIBJN464ifvkRVscSfW3kyJ1dCzqDZSWnKjLOKl-Ivq-kolIPqBbZJtffJPj7iuGJ9uaO-CoD7KPo7z9d6YMGPsdjMWQWb8ZM4Rv723JAWklVhmaHGUyl44js6xnzf54jodnbi4gJZ9TxUip_b0pHA12Xp6iSSPvenOfq4SUDRTr4LikbtJOv5hG28AztFtHUwFG" 
              alt="User"
            />
          </div>
          <h1 className="font-headline font-black tracking-tighter text-primary-container text-xl uppercase">
            Kinetic Atelier <span className="text-white/40 font-medium lowercase tracking-normal ml-1">Explorer</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="p-2 text-white/40 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          <button className="p-2 text-white/40 hover:text-white transition-colors">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-20 pb-24 px-6 flex flex-col lg:flex-row gap-6 h-full">
        {/* Map Section */}
        <section className="flex-1 min-h-[400px] lg:min-h-0 relative">
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            <div className="glass-card px-4 py-2 rounded-full flex items-center gap-2">
              <Compass className="w-4 h-4 text-primary-container" />
              <span className="text-[10px] uppercase tracking-widest font-bold text-white/60">Live Tracking</span>
            </div>
          </div>
          <Map 
            locations={locations} 
            center={mapCenter} 
            zoom={mapZoom} 
            onCenterChange={handleCenterChange}
          />
        </section>

        {/* Chat Section */}
        <section className="w-full lg:w-[450px] h-full flex flex-col">
          <Chat 
            onLocationFound={handleLocationFound} 
            onCenterChange={handleCenterChange} 
          />
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 bg-surface-container-low/60 backdrop-blur-2xl border-t border-white/10 px-4 pb-8 pt-4 flex justify-around items-center shadow-[0_-12px_48px_-12px_rgba(0,0,0,0.5)] rounded-t-[32px]">
        <div className="flex flex-col items-center justify-center text-white/40 px-5 py-2 hover:text-white transition-all cursor-pointer group">
          <Activity className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="font-sans uppercase tracking-[0.1em] text-[10px] font-bold mt-1">Coach</span>
        </div>
        <div className="flex flex-col items-center justify-center text-primary-container bg-primary-container/10 rounded-[32px] px-5 py-2 active:scale-95 transition-all cursor-pointer">
          <MapIcon className="w-6 h-6" />
          <span className="font-sans uppercase tracking-[0.1em] text-[10px] font-bold mt-1">Explorer</span>
        </div>
        <div className="flex flex-col items-center justify-center text-white/40 px-5 py-2 hover:text-white transition-all cursor-pointer group">
          <Zap className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="font-sans uppercase tracking-[0.1em] text-[10px] font-bold mt-1">Fuel</span>
        </div>
      </nav>

      {/* Decorative Elements */}
      <div className="fixed -top-24 -left-20 w-64 h-64 bg-primary-container/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="fixed -bottom-24 -right-20 w-96 h-96 bg-primary-container/5 rounded-full blur-[120px] pointer-events-none"></div>
    </div>
  );
}
