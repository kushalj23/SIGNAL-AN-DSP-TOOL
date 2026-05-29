import React, { useRef, useEffect } from 'react';

interface VisualizerCanvasProps {
  analyserNodeRef: React.MutableRefObject<AnalyserNode | null>;
  dataArrayRef: React.MutableRefObject<Uint8Array | null>;
  graphStyle: 'bars' | 'matlab';
  isFrozen: boolean;
}

export const VisualizerCanvas: React.FC<VisualizerCanvasProps> = ({ analyserNodeRef, dataArrayRef, graphStyle, isFrozen }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const isFrozenRef = useRef(isFrozen);

  useEffect(() => {
    isFrozenRef.current = isFrozen;
  }, [isFrozen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle High-DPI displays
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const drawGrid = (width: number, height: number) => {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Horizontal grid lines
      for (let y = 0; y <= height; y += height / 10) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      // Vertical grid lines
      for (let x = 0; x <= width; x += width / 10) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      ctx.stroke();
    };

    const renderLoop = () => {
      if (!analyserNodeRef.current || !dataArrayRef.current) {
        requestRef.current = requestAnimationFrame(renderLoop);
        return;
      }

      if (!isFrozenRef.current) {
        analyserNodeRef.current.getByteFrequencyData(dataArrayRef.current as any);
      }
      const bufferLength = analyserNodeRef.current.frequencyBinCount;

      ctx.clearRect(0, 0, rect.width, rect.height);

      if (graphStyle === 'matlab') {
        // Draw MATLAB style grid
        drawGrid(rect.width, rect.height);

        // Draw Line Plot
        ctx.beginPath();
        const sliceWidth = rect.width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArrayRef.current[i] / 255.0;
          const y = rect.height - (v * rect.height);

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        // Connect back to bottom to fill
        ctx.lineTo(rect.width, rect.height);
        ctx.lineTo(0, rect.height);
        ctx.closePath();

        // Fill gradient
        const fillGradient = ctx.createLinearGradient(0, 0, 0, rect.height);
        fillGradient.addColorStop(0, 'rgba(79, 70, 229, 0.4)'); // Indigo
        fillGradient.addColorStop(1, 'rgba(219, 39, 119, 0.05)'); // Pink
        ctx.fillStyle = fillGradient;
        ctx.fill();

        // Stroke line
        ctx.beginPath();
        x = 0;
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArrayRef.current[i] / 255.0;
          const y = rect.height - (v * rect.height);

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }
        ctx.strokeStyle = '#4f46e5'; // Solid indigo
        ctx.lineWidth = 2;
        ctx.shadowBlur = 0; // No neon bloom for formal matlab style
        ctx.stroke();

      } else {
        // Draw Bars Style
        const barWidth = (rect.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArrayRef.current[i] / 255) * rect.height;

          const gradient = ctx.createLinearGradient(0, rect.height, 0, 0);
          gradient.addColorStop(0, '#4f46e5'); // Deep Indigo
          gradient.addColorStop(0.5, '#db2777'); // Vivid Pink
          gradient.addColorStop(1, '#06b6d4'); // Electric Cyan

          ctx.fillStyle = gradient;

          // Neon Bloom Glow
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'rgba(219, 39, 119, 0.4)';

          ctx.fillRect(x, rect.height - barHeight, barWidth, barHeight);

          x += barWidth + 1;
        }
      }

      requestRef.current = requestAnimationFrame(renderLoop);
    };

    requestRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [analyserNodeRef, dataArrayRef, graphStyle]);

  // Adjust canvas size on window resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-64 sm:h-96 rounded-xl shadow-inner ${graphStyle === 'matlab' ? 'bg-white border border-slate-200' : 'bg-slate-900/5'}`}
      style={{ display: 'block' }}
    />
  );
};
