import { useRef, useState, useEffect } from 'react';

interface PlaybackEngineState {
  isPlaying: boolean;
  fftSize: number;
}

export const usePlaybackEngine = (audioUrl: string | null) => {
  const [state, setState] = useState<PlaybackEngineState>({
    isPlaying: false,
    fftSize: 1024,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  useEffect(() => {
    if (!audioUrl) return;

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioContextRef.current = audioCtx;

    const audioEl = new Audio(audioUrl);
    audioEl.crossOrigin = 'anonymous';
    audioElRef.current = audioEl;

    const source = audioCtx.createMediaElementSource(audioEl);
    sourceNodeRef.current = source;

    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = state.fftSize;
    analyser.smoothingTimeConstant = 0.8;
    analyserNodeRef.current = analyser;

    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

    audioEl.onplay = () => setState((s) => ({ ...s, isPlaying: true }));
    audioEl.onpause = () => setState((s) => ({ ...s, isPlaying: false }));
    audioEl.onended = () => setState((s) => ({ ...s, isPlaying: false }));

    return () => {
      audioEl.pause();
      source.disconnect();
      analyser.disconnect();
      audioCtx.close();
    };
  }, [audioUrl, state.fftSize]);

  const togglePlay = () => {
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
    if (state.isPlaying) {
      audioElRef.current?.pause();
    } else {
      audioElRef.current?.play();
    }
  };

  const setFftSize = (size: number) => {
    setState((prev) => ({ ...prev, fftSize: size }));
  };

  return {
    state,
    togglePlay,
    setFftSize,
    analyserNodeRef,
    dataArrayRef,
    audioElRef,
  };
};
