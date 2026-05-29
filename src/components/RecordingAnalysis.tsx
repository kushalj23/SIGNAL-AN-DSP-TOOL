import React, { useState } from 'react';
import { ArrowLeft, Play, Pause, Activity, LineChart } from 'lucide-react';
import { usePlaybackEngine } from '../hooks/usePlaybackEngine';
import { VisualizerCanvas } from './VisualizerCanvas';

interface RecordingAnalysisProps {
  audioUrl: string;
  onBack: () => void;
}

export const RecordingAnalysis: React.FC<RecordingAnalysisProps> = ({ audioUrl, onBack }) => {
  const { state, togglePlay, setFftSize, analyserNodeRef, dataArrayRef } = usePlaybackEngine(audioUrl);
  const [graphStyle, setGraphStyle] = useState<'bars' | 'matlab'>('matlab');

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <header className="flex items-center justify-between bg-white/40 backdrop-blur-md border border-white/50 shadow-xl shadow-sky-100/50 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-sm transition-all active:scale-95"
            title="Back to Live Dashboard"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-3xl font-serif font-bold text-slate-800 tracking-tight">Recording Analysis</h1>
            <p className="text-sm font-medium text-slate-500">Offline playback & inspection</p>
          </div>
        </div>
        
        <button
          onClick={togglePlay}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20 transition-all active:scale-95"
        >
          {state.isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          {state.isPlaying ? 'Pause' : 'Play Audio'}
        </button>
      </header>

      {/* Main Analysis Area */}
      <div className="bg-white/40 backdrop-blur-md border border-white/50 shadow-xl shadow-sky-100/50 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif font-bold text-slate-800 flex items-center gap-2">
            Spectrum Visualization
          </h2>
          <div className="flex gap-2 p-1 bg-white/50 border border-white/60 rounded-xl">
            <button
              onClick={() => setGraphStyle('matlab')}
              className={`p-2 rounded-lg transition-all ${graphStyle === 'matlab' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}
            >
              <LineChart className="w-4 h-4" />
            </button>
            <button
              onClick={() => setGraphStyle('bars')}
              className={`p-2 rounded-lg transition-all ${graphStyle === 'bars' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}
            >
              <Activity className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-6">
          <VisualizerCanvas analyserNodeRef={analyserNodeRef} dataArrayRef={dataArrayRef} graphStyle={graphStyle} isFrozen={!state.isPlaying} />
        </div>

        <div className="flex items-center gap-6 p-4 bg-white/50 border border-white/60 rounded-xl">
          <label className="text-sm font-bold text-slate-700 whitespace-nowrap">FFT Window Size (N)</label>
          <select
            value={state.fftSize}
            onChange={(e) => setFftSize(Number(e.target.value))}
            className="bg-white border border-slate-200 text-slate-800 font-semibold rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          >
            <option value="256">256</option>
            <option value="512">512</option>
            <option value="1024">1024</option>
            <option value="2048">2048</option>
            <option value="4096">4096</option>
          </select>

          {/* Hidden audio element to leverage native controls or just for the hook to bind to */}
          {/* We rely entirely on the custom play button above for control */}
        </div>
      </div>
    </div>
  );
};
