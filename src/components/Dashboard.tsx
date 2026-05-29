import React, { useState } from 'react';
import { Settings, Waves, SlidersHorizontal, Activity, Volume2, Circle, Square, Download, LineChart, Pause, Play } from 'lucide-react';
import { VisualizerCanvas } from './VisualizerCanvas';
import type { FilterType } from '../hooks/useAudioEngine';

interface DashboardProps {
  analyserNodeRef: React.MutableRefObject<AnalyserNode | null>;
  dataArrayRef: React.MutableRefObject<Uint8Array | null>;
  fftSize: number;
  setFftSize: (size: number) => void;
  filterType: FilterType;
  setFilterType: (type: FilterType) => void;
  filterFrequency: number;
  setFilterFrequency: (freq: number) => void;
  gain: number;
  setGain: (gain: number) => void;
  smoothing: number;
  setSmoothing: (smooth: number) => void;
  sampleRate: number;
  isFrozen: boolean;
  toggleFreeze: () => void;
  isRecording: boolean;
  startRecording: () => void;
  stopRecording: () => void;
  recordedAudioUrl: string | null;
  onAnalyze: () => void;
  onStop: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  analyserNodeRef,
  dataArrayRef,
  fftSize,
  setFftSize,
  filterType,
  setFilterType,
  filterFrequency,
  setFilterFrequency,
  gain,
  setGain,
  smoothing,
  setSmoothing,
  sampleRate,
  isFrozen,
  toggleFreeze,
  isRecording,
  startRecording,
  stopRecording,
  recordedAudioUrl,
  onAnalyze,
  onStop,
}) => {
  const [graphStyle, setGraphStyle] = useState<'bars' | 'matlab'>('matlab');
  const [isExiting, setIsExiting] = useState(false);
  
  const handlePowerOff = () => {
    setIsExiting(true);
    setTimeout(() => {
      onStop();
    }, 600);
  };

  const nyquist = sampleRate / 2;
  const binResolution = sampleRate / fftSize;

  return (
    <div className={`w-full max-w-7xl mx-auto flex flex-col gap-8 font-sans transition-all duration-700 ease-in-out origin-top ${
      isExiting ? 'opacity-0 scale-95 blur-xl pointer-events-none' : 'opacity-100 scale-100 blur-0'
    }`}>
      {/* Header */}
      <header className="flex items-center justify-between bg-white/40 backdrop-blur-md border border-white/50 shadow-xl shadow-sky-100/50 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-tr from-violet-500 to-indigo-500 rounded-xl shadow-lg shadow-indigo-500/30">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-serif italic font-bold text-slate-800 tracking-tight">Spectrum Dashboard</h1>
            <p className="text-sm font-medium text-slate-500">Real-Time DSP Analysis</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button
            onClick={toggleFreeze}
            className={`flex items-center gap-2 px-5 py-2.5 font-semibold rounded-xl shadow-md transition-all active:scale-95 ${
              isFrozen ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-indigo-500/20' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            {isFrozen ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
            {isFrozen ? 'Resume Graph' : 'Freeze Snapshot'}
          </button>

          {isRecording ? (
            <button
              onClick={stopRecording}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl shadow-md transition-all active:scale-95 animate-pulse"
            >
              <Square className="w-4 h-4 text-rose-500 fill-current" />
              Stop Recording
            </button>
          ) : (
            <button
              onClick={startRecording}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl shadow-sm transition-all active:scale-95"
            >
              <Circle className="w-4 h-4 text-rose-500 fill-current" />
              Record Output
            </button>
          )}

          {recordedAudioUrl && !isRecording && (
            <>
              <button
                onClick={onAnalyze}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl shadow-md shadow-indigo-500/20 transition-all active:scale-95"
              >
                <Activity className="w-4 h-4" />
                Analyze Recording
              </button>
              <a
                href={recordedAudioUrl}
                download="dsp_output.webm"
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl shadow-md shadow-emerald-500/20 transition-all active:scale-95"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            </>
          )}

          <button
            onClick={handlePowerOff}
            className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-xl shadow-md shadow-rose-500/20 transition-all active:scale-95"
          >
            Power Off
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Canvas Area */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white/40 backdrop-blur-md border border-white/50 shadow-xl shadow-sky-100/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif italic font-bold text-slate-800 flex items-center gap-2">
                <Waves className="w-6 h-6 text-indigo-500" />
                Frequency Response
              </h2>
              <div className="flex items-center gap-4">
                <div className="flex gap-2 p-1 bg-white/50 border border-white/60 rounded-xl">
                  <button
                    onClick={() => setGraphStyle('matlab')}
                    className={`p-2 rounded-lg transition-all ${graphStyle === 'matlab' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}
                    title="MATLAB Style Grid"
                  >
                    <LineChart className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setGraphStyle('bars')}
                    className={`p-2 rounded-lg transition-all ${graphStyle === 'bars' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}
                    title="Neon Bar Graph"
                  >
                    <Activity className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-4 text-xs font-semibold text-slate-500 bg-white/50 px-4 py-2 rounded-lg border border-white/60">
                  <span>Nyquist: {Math.round(nyquist)} Hz</span>
                  <span className="w-px bg-slate-300"></span>
                  <span>Δf: {binResolution.toFixed(2)} Hz</span>
                </div>
              </div>
            </div>
            
            <VisualizerCanvas analyserNodeRef={analyserNodeRef} dataArrayRef={dataArrayRef} graphStyle={graphStyle} isFrozen={isFrozen} />
          </div>
        </div>

        {/* DSP Controls */}
        <div className="flex flex-col gap-6">
          <div className="bg-white/40 backdrop-blur-md border border-white/50 shadow-xl shadow-sky-100/50 rounded-2xl p-6">
            <h2 className="text-2xl font-serif italic font-bold text-slate-800 flex items-center gap-2 mb-6">
              <Settings className="w-6 h-6 text-indigo-500" />
              DSP Parameters
            </h2>

            {/* FFT Size */}
            <div className="mb-8">
              <label className="block text-sm font-bold text-slate-700 mb-3">FFT Window Size (N)</label>
              <select
                value={fftSize}
                onChange={(e) => setFftSize(Number(e.target.value))}
                className="w-full bg-white/60 border border-white/60 text-slate-800 font-semibold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              >
                <option value="256">256</option>
                <option value="512">512</option>
                <option value="1024">1024</option>
                <option value="2048">2048</option>
                <option value="4096">4096</option>
                <option value="8192">8192</option>
              </select>
            </div>

            <hr className="border-white/50 mb-8" />

            <h2 className="text-2xl font-serif italic font-bold text-slate-800 flex items-center gap-2 mb-6">
              <SlidersHorizontal className="w-6 h-6 text-indigo-500" />
              IIR Filter (Biquad)
            </h2>

            {/* Filter Type */}
            <div className="mb-6 flex gap-2 p-1 bg-white/50 border border-white/60 rounded-xl">
              {(['bypass', 'lowpass', 'highpass'] as FilterType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all capitalize ${
                    filterType === type
                      ? 'bg-indigo-500 text-white shadow-md'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Filter Frequency Slider */}
            <div className="mb-8">
              <div className="flex justify-between items-end mb-3">
                <label className="block text-sm font-bold text-slate-700">Cutoff Frequency</label>
                <span className="text-sm font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                  {filterFrequency} Hz
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="20000"
                step="1"
                value={filterFrequency}
                onChange={(e) => setFilterFrequency(Number(e.target.value))}
                disabled={filterType === 'bypass'}
                className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-500 shadow-inner bg-slate-200/80 ${
                  filterType === 'bypass' ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
            </div>

            <hr className="border-white/50 mb-8" />

            <h2 className="text-2xl font-serif italic font-bold text-slate-800 flex items-center gap-2 mb-6">
              <Volume2 className="w-6 h-6 text-indigo-500" />
              Output Dynamics
            </h2>

            {/* Gain Slider */}
            <div className="mb-6">
              <div className="flex justify-between items-end mb-3">
                <label className="block text-sm font-bold text-slate-700">Gain</label>
                <span className="text-sm font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                  {gain.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={gain}
                onChange={(e) => setGain(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-500 shadow-inner bg-slate-200/80"
              />
            </div>

            {/* Smoothing Slider */}
            <div className="mb-4">
              <div className="flex justify-between items-end mb-3">
                <label className="block text-sm font-bold text-slate-700">Smoothing Constant</label>
                <span className="text-sm font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                  {smoothing.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.99"
                step="0.01"
                value={smoothing}
                onChange={(e) => setSmoothing(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-500 shadow-inner bg-slate-200/80"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
