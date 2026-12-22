import { useEffect, useRef } from 'react';
import { GameEngine } from '@/engine/GameEngine';
import { BootScene } from '@/scenes/BootScene';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const engine = new GameEngine(canvas, container);
    const bootScene = new BootScene(() => engine.isReducedMotion());
    engine.registerScene(bootScene);
    engine.start('BootScene');

    return () => {
      engine.destroy();
    };
  }, []);

  return (
    <main className="game-viewport" ref={containerRef}>
      <div className="game-canvas-wrapper">
        <canvas
          ref={canvasRef}
          className="game-canvas"
          aria-label="Bonsai Pyrometer Game Canvas"
        />
      </div>
    </main>
  );
}

export default App;
