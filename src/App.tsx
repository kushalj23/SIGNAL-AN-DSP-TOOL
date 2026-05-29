import { useState } from 'react';
import { useAudioEngine } from './hooks/useAudioEngine';
import { AudioStarter } from './components/AudioStarter';
import { Dashboard } from './components/Dashboard';
import { RecordingAnalysis } from './components/RecordingAnalysis';

function App() {
  const [currentView, setCurrentView] = useState<'live' | 'analysis'>('live');
  const {
    state,
    startEngine,
    stopEngine,
    setFftSize,
    setFilterType,
    setFilterFrequency,
    setGain,
    setSmoothing,
    toggleFreeze,
    startRecording,
    stopRecording,
    analyserNodeRef,
    dataArrayRef,
  } = useAudioEngine();

  return (
    <div className="bg-gradient-to-tr from-slate-100 via-sky-50 to-emerald-50 min-h-screen p-4 sm:p-6 font-sans text-slate-800">
      {!state.isInitialized && <AudioStarter onStart={startEngine} />}
      
      {state.isInitialized && currentView === 'live' && (
        <div className="animate-fade-in-up">
          <Dashboard
            analyserNodeRef={analyserNodeRef}
            dataArrayRef={dataArrayRef}
            fftSize={state.fftSize}
            setFftSize={setFftSize}
            filterType={state.filterType}
            setFilterType={setFilterType}
            filterFrequency={state.filterFrequency}
            setFilterFrequency={setFilterFrequency}
            gain={state.gain}
            setGain={setGain}
            smoothing={state.smoothing}
            setSmoothing={setSmoothing}
            sampleRate={state.sampleRate}
            isFrozen={state.isFrozen}
            toggleFreeze={toggleFreeze}
            isRecording={state.isRecording}
            startRecording={startRecording}
            stopRecording={stopRecording}
            recordedAudioUrl={state.recordedAudioUrl}
            onAnalyze={() => setCurrentView('analysis')}
            onStop={stopEngine}
          />
        </div>
      )}

      {state.isInitialized && currentView === 'analysis' && state.recordedAudioUrl && (
        <div className="animate-fade-in-up">
          <RecordingAnalysis
            audioUrl={state.recordedAudioUrl}
            onBack={() => setCurrentView('live')}
          />
        </div>
      )}
    </div>
  );
}

export default App;
