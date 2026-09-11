"use client";

import { useEffect, useRef, useState } from "react";
import { X, RotateCcw, Trophy } from "lucide-react";

interface FlappyBirdGameProps {
  onClose: () => void;
}

export default function FlappyBirdGame({ onClose }: FlappyBirdGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"IDLE" | "PLAYING" | "GAMEOVER">("IDLE");
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);

  const stateRef = useRef({
    birdY: 150,
    velocity: 0,
    gravity: 0.35,
    jump: -6.5,
    pipes: [] as { x: number; top: number; bottom: number; passed: boolean }[],
    score: 0,
    running: false,
  });

  useEffect(() => {
    const saved = localStorage.getItem("flappy_highscore");
    if (saved) setHighScore(parseInt(saved, 10) || 0);
  }, []);

  const startGame = () => {
    stateRef.current = {
      birdY: 180,
      velocity: -4,
      gravity: 0.32,
      jump: -6,
      pipes: [
        { x: 320, top: 100, bottom: 120, passed: false },
        { x: 500, top: 140, bottom: 100, passed: false },
      ],
      score: 0,
      running: true,
    };
    setScore(0);
    setGameState("PLAYING");
  };

  const handleTap = () => {
    if (stateRef.current.running) {
      stateRef.current.velocity = stateRef.current.jump;
    } else if (gameState !== "PLAYING") {
      startGame();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const gameLoop = () => {
      const state = stateRef.current;

      // Update physics if running
      if (state.running) {
        state.velocity += state.gravity;
        state.birdY += state.velocity;

        // Spawn & move pipes
        state.pipes.forEach((p) => {
          p.x -= 2.2;
          if (p.x < 50 && !p.passed) {
            p.passed = true;
            state.score += 1;
            setScore(state.score);
          }
        });

        // Add new pipe
        if (state.pipes.length > 0 && state.pipes[state.pipes.length - 1].x < 180) {
          const topH = Math.floor(Math.random() * 140) + 40;
          const gap = 110;
          state.pipes.push({
            x: 340,
            top: topH,
            bottom: canvas.height - topH - gap,
            passed: false,
          });
        }

        // Remove off-screen pipes
        if (state.pipes.length > 0 && state.pipes[0].x < -50) {
          state.pipes.shift();
        }

        // Check boundaries collision
        if (state.birdY > canvas.height - 20 || state.birdY < 0) {
          state.running = false;
          setGameState("GAMEOVER");
          setHighScore((prev) => {
            const next = Math.max(prev, state.score);
            localStorage.setItem("flappy_highscore", next.toString());
            return next;
          });
        }

        // Pipe collision
        state.pipes.forEach((p) => {
          if (p.x < 70 && p.x + 40 > 50) {
            if (state.birdY < p.top || state.birdY + 20 > canvas.height - p.bottom) {
              state.running = false;
              setGameState("GAMEOVER");
              setHighScore((prev) => {
                const next = Math.max(prev, state.score);
                localStorage.setItem("flappy_highscore", next.toString());
                return next;
              });
            }
          }
        });
      }

      // Draw background
      ctx.fillStyle = "#070D1B";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw starry dots background
      ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
      for (let i = 0; i < 20; i++) {
        ctx.fillRect((i * 37) % canvas.width, (i * 23) % canvas.height, 2, 2);
      }

      // Draw pipes (Teal gradient styling)
      state.pipes.forEach((p) => {
        const grad = ctx.createLinearGradient(p.x, 0, p.x + 40, 0);
        grad.addColorStop(0, "#0D9488");
        grad.addColorStop(1, "#2DD4BF");
        ctx.fillStyle = grad;

        // Top pipe
        ctx.fillRect(p.x, 0, 40, p.top);
        // Bottom pipe
        ctx.fillRect(p.x, canvas.height - p.bottom, 40, p.bottom);
      });

      // Draw Bird (Pulse Orb)
      ctx.beginPath();
      ctx.arc(60, state.birdY, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#FF6B6B";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      // Wing glow
      ctx.beginPath();
      ctx.arc(56, state.birdY - 2, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [gameState]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xs bg-[#0F172A] border border-slate-800 rounded-3xl p-4 flex flex-col items-center shadow-2xl relative">
        {/* Header */}
        <div className="w-full flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">🐤</span>
            <h3 className="text-white font-extrabold text-sm">Flappy Urge Wave</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scoreboard */}
        <div className="flex items-center justify-between w-full px-3 py-1.5 bg-slate-900/80 rounded-xl mb-3 border border-slate-800 text-xs">
          <span className="text-slate-400">Score: <strong className="text-teal-400 text-sm">{score}</strong></span>
          <span className="text-slate-400 flex items-center gap-1">
            <Trophy className="w-3 h-3 text-amber-400" /> Best: <strong className="text-amber-400">{highScore}</strong>
          </span>
        </div>

        {/* Game Canvas Container */}
        <div
          onClick={handleTap}
          className="relative w-full h-[320px] rounded-2xl overflow-hidden cursor-pointer select-none border border-teal-500/30 shadow-inner"
        >
          <canvas
            ref={canvasRef}
            width={300}
            height={320}
            className="w-full h-full block"
          />

          {gameState === "IDLE" && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4">
              <span className="text-3xl mb-2 animate-bounce">🐤</span>
              <p className="text-white font-black text-sm mb-1">Tap to Fly</p>
              <p className="text-slate-400 text-xs">Dodge urge obstacles!</p>
            </div>
          )}

          {gameState === "GAMEOVER" && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4">
              <h4 className="text-red-400 font-black text-lg mb-1">Wave Crashed!</h4>
              <p className="text-slate-300 text-xs mb-3">Score: {score}</p>
              <button
                onClick={startGame}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg transition-transform active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Play Again
              </button>
            </div>
          )}
        </div>

        <p className="text-[10px] text-slate-500 mt-3 text-center">
          Tap anywhere on screen to flap. Focus your mind!
        </p>
      </div>
    </div>
  );
}
