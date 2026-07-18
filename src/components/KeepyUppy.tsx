import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, RotateCcw, Wind, AlertCircle, Sparkles, Volume2, VolumeX } from "lucide-react";

export const KeepyUppy: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      const saved = localStorage.getItem("keepy_uppy_highscore");
      return saved ? parseInt(saved, 10) : 0;
    } catch (e) {
      console.warn("localStorage is not accessible in this sandbox context:", e);
      return 0;
    }
  });
  const [isPopped, setIsPopped] = useState(false);
  const [windActive, setWindActive] = useState(false);
  const [windDirection, setWindDirection] = useState<"left" | "right">("left");
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Physics state
  const [balloon, setBalloon] = useState({
    x: 150, // relative to game container
    y: 100,
    vx: 0,
    vy: 0,
    size: 90,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | null>(null);

  // Play synthesized audio using Web Audio API
  const playSynthesizedSound = (type: "bounce" | "pop" | "wind" | "highScore") => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      if (type === "bounce") {
        // High-pitched sweet bouncy synth chime
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "pop") {
        // Low explode and friction snap pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === "wind") {
        // Soft white noise wind swell
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(260, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } else if (type === "highScore") {
        // Double triumphant chimes
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.start();
        osc2.start(ctx.currentTime + 0.1);
        osc1.stop(ctx.currentTime + 0.4);
        osc2.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  };

  // Start wind currents randomly
  useEffect(() => {
    if (!isPlaying || isPopped) return;
    
    const windInterval = setInterval(() => {
      if (Math.random() > 0.4) {
        setWindDirection(Math.random() > 0.5 ? "left" : "right");
        setWindActive(true);
        playSynthesizedSound("wind");
        
        setTimeout(() => {
          setWindActive(false);
        }, 2000); // wind blows for 2 seconds
      }
    }, 5000);

    return () => clearInterval(windInterval);
  }, [isPlaying, isPopped]);

  // Main game physics loop
  useEffect(() => {
    if (!isPlaying || isPopped) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      return;
    }

    const updatePhysics = () => {
      setBalloon((prev) => {
        if (!containerRef.current) return prev;
        const rect = containerRef.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        // Constants
        const GRAVITY = 0.18;
        const DRAG = 0.99;

        // Apply forces
        let nvy = prev.vy + GRAVITY;
        let nvx = prev.vx;

        if (windActive) {
          const windForce = windDirection === "left" ? -0.15 : 0.15;
          nvx += windForce;
        }

        // Apply drag
        nvx *= DRAG;
        nvy *= DRAG;

        // Calculate next position
        let nx = prev.x + nvx;
        let ny = prev.y + nvy;

        const margin = prev.size / 2;

        // Side wall collisions with bounce
        if (nx < margin) {
          nx = margin;
          nvx = -nvx * 0.7; // bounce with energy loss
        } else if (nx > width - margin) {
          nx = width - margin;
          nvx = -nvx * 0.7;
        }

        // Ceiling collision
        if (ny < margin) {
          ny = margin;
          nvy = -nvy * 0.4; // slide down slightly
        }

        // Floor collision -> POP!
        if (ny > height - margin) {
          ny = height - margin;
          setIsPopped(true);
          setIsPlaying(false);
          playSynthesizedSound("pop");
          return { ...prev, x: nx, y: ny, vx: 0, vy: 0 };
        }

        return { ...prev, x: nx, y: ny, vx: nvx, vy: nvy };
      });

      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, isPopped, windActive, windDirection]);

  // Handle high score updates
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      try {
        localStorage.setItem("keepy_uppy_highscore", score.toString());
      } catch (e) {
        console.warn("localStorage setItem failed:", e);
      }
      if (score > 0 && score % 10 === 0) {
        playSynthesizedSound("highScore");
      }
    }
  }, [score, highScore]);

  // Boost the balloon upon tapping
  const handleBalloonTap = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!isPlaying || isPopped) return;

    setBalloon((prev) => {
      // Find tap offset to apply angle
      let clickX = 0;
      if ("clientX" in e) {
        clickX = e.clientX;
      } else if (e.touches && e.touches.length > 0) {
        clickX = e.touches[0].clientX;
      }

      const balloonElem = e.currentTarget.getBoundingClientRect();
      const balloonCenter = balloonElem.left + balloonElem.width / 2;
      const offset = (clickX - balloonCenter) / (balloonElem.width / 2); // -1 (left edge) to 1 (right edge)

      // Apply upward force and horizontal drift based on tap location
      const vyBoost = -7.5;
      const vxBoost = offset * 3.5;

      playSynthesizedSound("bounce");

      return {
        ...prev,
        vy: vyBoost,
        vx: prev.vx * 0.5 + vxBoost, // blend existing horizontal inertia with boost
      };
    });

    setScore((s) => s + 1);
  };

  const startGame = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setBalloon({
      x: rect.width / 2,
      y: rect.height / 3,
      vx: (Math.random() - 0.5) * 2,
      vy: -3,
      size: 90,
    });
    setScore(0);
    setIsPopped(false);
    setIsPlaying(true);
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 max-w-lg mx-auto h-full">
      {/* Title & Rules Banner */}
      <div className="text-center mb-2">
        <h2 className="text-2xl font-bold text-sky-600 flex items-center justify-center gap-2">
          🎈 キーピーアップ (Keepy Uppy) 🎈
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          風船をタップして、地面におとさないようにずーっと浮かせてあそぼう！
        </p>
      </div>

      {/* Control row */}
      <div className="flex justify-between items-center w-full px-4 py-2 bg-sky-50 rounded-2xl border-2 border-sky-100 mb-2 shadow-inner">
        <div className="flex gap-4">
          <div className="text-center">
            <span className="text-[10px] text-gray-400 block font-bold">スコア</span>
            <span className="text-xl font-extrabold text-sky-600 font-mono">{score}</span>
          </div>
          <div className="text-center border-l-2 border-sky-100 pl-4">
            <span className="text-[10px] text-gray-400 block font-bold">ハイスコア</span>
            <span className="text-xl font-extrabold text-orange-500 font-mono flex items-center gap-1">
              <Sparkles className="w-4 h-4 fill-amber-400 text-amber-500 inline" /> {highScore}
            </span>
          </div>
        </div>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-1.5 rounded-full hover:bg-sky-200 transition bg-white border border-sky-200 shadow-sm text-sky-500"
          id="toggle_sound_keepy_uppy"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Playable Stage */}
      <div
        ref={containerRef}
        className="relative w-full aspect-square md:h-[400px] bg-gradient-to-b from-sky-300 via-sky-200 to-amber-50 rounded-3xl overflow-hidden border-4 border-sky-400 shadow-lg cursor-pointer"
        onClick={startGame}
        id="keepy_uppy_stage"
      >
        {/* Animated Background Clouds */}
        <div className="absolute top-8 left-[10%] opacity-30 animate-pulse duration-1000">
          <div className="w-16 h-8 bg-white rounded-full"></div>
          <div className="w-10 h-10 bg-white rounded-full -mt-6 ml-4"></div>
        </div>
        <div className="absolute top-16 right-[15%] opacity-20 animate-pulse duration-700">
          <div className="w-24 h-10 bg-white rounded-full"></div>
          <div className="w-12 h-12 bg-white rounded-full -mt-8 ml-6"></div>
        </div>

        {/* Windy Storm warning indicator */}
        <AnimatePresence>
          {windActive && (
            <motion.div
              initial={{ opacity: 0, x: windDirection === "left" ? 50 : -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`absolute top-1/3 ${
                windDirection === "left" ? "right-4" : "left-4"
              } bg-white/70 backdrop-blur-sm rounded-full px-3 py-1 text-sky-700 border border-sky-300 flex items-center gap-1 text-xs font-bold pointer-events-none z-10`}
            >
              <Wind className="w-4 h-4 animate-bounce" />
              {windDirection === "left" ? "← つよい風がふいてきた！" : "つよい風がふいてきた！ →"}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Red Balloon */}
        {isPlaying && !isPopped && (
          <motion.div
            style={{
              position: "absolute",
              left: balloon.x - balloon.size / 2,
              top: balloon.y - balloon.size / 2,
              width: balloon.size,
              height: balloon.size * 1.15, // Balloon shaped
            }}
            onMouseDown={handleBalloonTap}
            onTouchStart={handleBalloonTap}
            className="flex flex-col items-center justify-center pointer-events-auto filter drop-shadow-md cursor-pointer select-none"
            id="keepy_uppy_balloon"
            animate={{
              rotate: balloon.vx * 3, // slightly tilt to speed direction
            }}
          >
            {/* Balloon Body */}
            <div className="relative w-full h-[85%] bg-gradient-to-tr from-red-600 via-red-500 to-pink-300 rounded-full flex items-center justify-center">
              {/* Shine Highlight */}
              <div className="absolute top-3 left-4 w-5 h-7 bg-white/50 rounded-full rotate-12" />
              
              {/* Face Details */}
              <div className="flex gap-2.5 opacity-65 select-none pointer-events-none mt-2">
                <div className="w-2 h-2.5 bg-white rounded-full" />
                <div className="w-2 h-2.5 bg-white rounded-full" />
              </div>
            </div>
            {/* Balloon Knot */}
            <div className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[8px] border-b-red-600 -mt-1" />
            {/* Balloon String */}
            <div className="w-0.5 h-10 bg-white/80 origin-top rotate-3" />
          </motion.div>
        )}

        {/* Popped Animation */}
        <AnimatePresence>
          {isPopped && (
            <motion.div
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 1.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{
                position: "absolute",
                left: balloon.x - 45,
                top: balloon.y - 45,
              }}
              className="w-24 h-24 text-red-500 font-black text-xl flex items-center justify-center pointer-events-none"
            >
              💥 POP!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start / Reset Splash overlays */}
        {!isPlaying && (
          <div className="absolute inset-0 bg-sky-900/40 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 text-white pointer-events-auto">
            {isPopped ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-3xl p-6 border-4 border-orange-400 text-gray-800 shadow-xl max-w-xs flex flex-col items-center gap-3"
              >
                <div className="text-4xl">😭</div>
                <h3 className="text-xl font-bold text-orange-500">あーっ！われちゃった！</h3>
                <p className="text-xs text-gray-500">
                  でも、とってもいいせんをいってたよ！{score} かいもつづけられたね！
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startGame();
                  }}
                  className="mt-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold rounded-full shadow-md transition flex items-center gap-1.5 text-sm"
                  id="btn_retry_keepy_uppy"
                >
                  <RotateCcw className="w-4 h-4" /> もういっかい！
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-3xl p-6 border-4 border-sky-400 text-gray-800 shadow-xl max-w-xs flex flex-col items-center gap-3"
              >
                <div className="text-5xl animate-bounce">🎈</div>
                <h3 className="text-xl font-bold text-sky-500">キーピー・アップイ</h3>
                <p className="text-xs text-gray-500">
                  風船がおちないようにタップしよう！たまにつよい風がふくから気をつけてね！
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startGame();
                  }}
                  className="mt-2 px-6 py-3 bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-extrabold text-base rounded-full shadow-lg transition flex items-center gap-1.5 animate-pulse"
                  id="btn_start_keepy_uppy"
                >
                  <Play className="w-5 h-5 fill-current" /> はじめるよ！
                </button>
              </motion.div>
            )}
          </div>
        )}

        {/* Floor Warning Bar */}
        <div className="absolute bottom-0 inset-x-0 h-4 bg-amber-200 border-t-2 border-amber-300 pointer-events-none" />
      </div>

      {/* Bluey and Bingo Cheering Section */}
      <div className="mt-2 p-2 bg-amber-50 rounded-2xl border border-amber-200 text-center text-xs text-amber-700 flex items-center gap-2 max-w-sm">
        <span className="text-lg">🐕</span>
        <span>
          <strong>ブルーイ：</strong>「風船がおちないように、おしりでポン！あたまできゃっち！」
        </span>
      </div>
    </div>
  );
};
