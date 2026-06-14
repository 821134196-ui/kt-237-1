import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../store/simulationStore';

const FRAME_INTERVAL = 1000 / 60;

export function useSimulationLoop() {
  const isRunning = useSimulationStore((s) => s.isRunning);
  const dt = useSimulationStore((s) => s.solverConfig.dt);
  const speed = useSimulationStore((s) => s.solverConfig.speed);
  const advance = useSimulationStore((s) => s.advance);
  const totalTime = useSimulationStore((s) => s.solverConfig.totalTime);
  const currentT = useSimulationStore((s) => s.t[s.t.length - 1] ?? 0);
  const pause = useSimulationStore((s) => s.pause);

  const lastFrame = useRef<number>(0);
  const acc = useRef<number>(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = null;
      return;
    }

    lastFrame.current = performance.now();
    acc.current = 0;

    const loop = (now: number) => {
      const delta = now - lastFrame.current;
      lastFrame.current = now;

      const simSecondsPerRealSecond = speed;
      acc.current += (delta / 1000) * simSecondsPerRealSecond;

      const maxStepsPerFrame = 200;
      let steps = 0;
      while (acc.current >= dt && steps < maxStepsPerFrame) {
        acc.current -= dt;
        steps++;
      }
      if (steps > 0) advance(steps);

      const s = useSimulationStore.getState();
      if ((s.t[s.t.length - 1] ?? 0) >= totalTime) {
        pause();
        return;
      }
      void currentT;
      rafId.current = requestAnimationFrame(loop);
    };

    rafId.current = requestAnimationFrame(loop);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [isRunning, dt, speed, advance, totalTime, currentT, pause]);

  void FRAME_INTERVAL;
}
