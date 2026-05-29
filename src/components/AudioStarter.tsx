import React, { useState } from 'react';
import { Activity, Mic } from 'lucide-react';

interface AudioStarterProps {
  onStart: () => void;
}

export const AudioStarter: React.FC<AudioStarterProps> = ({ onStart }) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleStart = () => {
    setIsExiting(true);
    setTimeout(() => {
      onStart();
    }, 600); // Wait for the exit animation to finish
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 overflow-hidden transition-all duration-700 ease-in-out origin-center ${
      isExiting ? 'opacity-0 scale-110 blur-xl pointer-events-none' : 'opacity-100 scale-100 blur-0'
    }`}>
      {/* Dynamic Animated Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/30 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-pink-600/30 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-emerald-600/30 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center max-w-4xl w-full p-8 text-center">
        {/* Logo Container with Glow */}
        <div className="relative mb-12 group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-full overflow-hidden border-4 border-white/10 shadow-2xl">
            <img 
              src="/logo.png" 
              alt="Signal Logo" 
              className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700 ease-out"
              onError={(e) => {
                // Fallback if logo.png is not placed yet
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden w-full h-full bg-slate-800 flex items-center justify-center">
              <Activity className="w-24 h-24 text-indigo-500 animate-pulse" />
            </div>
          </div>
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-pink-200 mb-6 tracking-tight drop-shadow-sm">
          Signal Processing
        </h1>
        
        <p className="text-xl sm:text-2xl text-slate-300 mb-12 max-w-2xl font-light leading-relaxed">
          High-performance, browser-native Real-Time Audio Spectrum Analyzer. Connect your microphone to begin the analysis.
        </p>
        
        <button
          onClick={handleStart}
          className="group relative px-8 py-5 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all active:scale-95 text-xl flex items-center justify-center gap-4 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-pink-500/10 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          <Mic className="w-6 h-6 text-indigo-600 group-hover:scale-110 transition-transform duration-300" />
          <span className="relative z-10">Initialize Audio Engine</span>
        </button>
      </div>

      {/* Global CSS for the blob animations in this component */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};
