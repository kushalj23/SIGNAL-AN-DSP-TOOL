import { useRef, useState, useCallback, useEffect } from 'react';

export type FilterType = 'lowpass' | 'highpass' | 'bypass';

export interface AudioEngineState {
  isInitialized: boolean;
  fftSize: number;
  filterType: FilterType;
  filterFrequency: number;
  sampleRate: number;
  gain: number;
  smoothing: number;
  isRecording: boolean;
  recordedAudioUrl: string | null;
  isFrozen: boolean;
}

export const useAudioEngine = () => {
  const [state, setState] = useState<AudioEngineState>({
    isInitialized: false,
    fftSize: 1024,
    filterType: 'bypass',
    filterFrequency: 2000,
    sampleRate: 44100,
    gain: 1.0,
    smoothing: 0.8,
    isRecording: false,
    recordedAudioUrl: null,
    isFrozen: false,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  // Recording Refs
  const destinationNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startEngine = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      mediaStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceNodeRef.current = source;

      const filter = audioCtx.createBiquadFilter();
      filterNodeRef.current = filter;
      filter.type = state.filterType === 'bypass' ? 'allpass' : state.filterType;
      filter.frequency.value = state.filterFrequency;

      const gainNode = audioCtx.createGain();
      gainNode.gain.value = state.gain;
      gainNodeRef.current = gainNode;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = state.fftSize;
      analyser.smoothingTimeConstant = state.smoothing;
      analyserNodeRef.current = analyser;

      // Recording destination
      const destination = audioCtx.createMediaStreamDestination();
      destinationNodeRef.current = destination;

      // Pipeline: Source -> Filter -> Gain -> Analyser & Destination
      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(analyser);
      gainNode.connect(destination);

      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

      setState((prev) => ({
        ...prev,
        isInitialized: true,
        sampleRate: audioCtx.sampleRate,
        recordedAudioUrl: null,
      }));
    } catch (err) {
      console.error('Failed to initialize audio engine', err);
      alert('Microphone access is required for the spectrum analyzer.');
    }
  };

  const stopEngine = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    if (filterNodeRef.current) {
      filterNodeRef.current.disconnect();
      filterNodeRef.current = null;
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.disconnect();
      gainNodeRef.current = null;
    }
    if (analyserNodeRef.current) {
      analyserNodeRef.current.disconnect();
      analyserNodeRef.current = null;
    }
    if (destinationNodeRef.current) {
      destinationNodeRef.current.disconnect();
      destinationNodeRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setState((prev) => ({ ...prev, isInitialized: false, isRecording: false, isFrozen: false }));
  }, []);

  const setFftSize = (size: number) => {
    setState((prev) => ({ ...prev, fftSize: size }));
    if (analyserNodeRef.current) {
      analyserNodeRef.current.fftSize = size;
      dataArrayRef.current = new Uint8Array(analyserNodeRef.current.frequencyBinCount);
    }
  };

  const setFilterType = (type: FilterType) => {
    setState((prev) => ({ ...prev, filterType: type }));
    if (filterNodeRef.current) {
      filterNodeRef.current.type = type === 'bypass' ? 'allpass' : type;
    }
  };

  const setFilterFrequency = (freq: number) => {
    setState((prev) => ({ ...prev, filterFrequency: freq }));
    if (filterNodeRef.current) {
      filterNodeRef.current.frequency.value = freq;
    }
  };

  const setGain = (value: number) => {
    setState((prev) => ({ ...prev, gain: value }));
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = value;
    }
  };

  const setSmoothing = (value: number) => {
    setState((prev) => ({ ...prev, smoothing: value }));
    if (analyserNodeRef.current) {
      analyserNodeRef.current.smoothingTimeConstant = value;
    }
  };

  const toggleFreeze = () => {
    setState((prev) => ({ ...prev, isFrozen: !prev.isFrozen }));
  };

  const startRecording = () => {
    if (!destinationNodeRef.current) return;
    audioChunksRef.current = [];
    
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(destinationNodeRef.current.stream);
    } catch (e) {
      console.error('MediaRecorder initialization failed:', e);
      alert('Audio recording is not supported in this browser.');
      return;
    }

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType });
      const url = URL.createObjectURL(blob);
      setState((prev) => ({ ...prev, recordedAudioUrl: url }));
    };

    recorder.start(100);
    mediaRecorderRef.current = recorder;
    setState((prev) => ({ ...prev, isRecording: true, recordedAudioUrl: null }));
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setState((prev) => ({ ...prev, isRecording: false }));
  };

  useEffect(() => {
    return () => {
      stopEngine();
    };
  }, [stopEngine]);

  return {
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
  };
};
