import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sun, Cloud, Check, RefreshCw, Trophy, Play, Star, Sparkles } from "lucide-react";
import { CharacterSVG } from "./CharacterSVG";

export const Shadowlands: React.FC = () => {
  // Sun Position state (from -60 degrees to 60 degrees representing morning to evening)
  const [sunAngle, setSunAngle] = useState(0); // 0 is noon (noon shadows)
  const [isCloudActive, setIsCloudActive] = useState(false);
  const [isUmbrellaActive, setIsUmbrellaActive] = useState(false);
  const [gameState, setGameState] = useState<"idle" | "walking" | "success" | "fail">("idle");
  const [currentStep, setCurrentStep] = useState(0); // 0: start, 1, 2, 3: goal
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("太陽のスライダーをうごかして、かげをのばそう！芝生（しばふ）は太陽があたってアチチだよ！");

  // Stepping stones coordinate system (simplified relative percentage offsets from left to right)
  // Stepping stone spots that need shadows
  const stones = [
    { id: 0, x: 25, y: 55, name: "かげ石 A", treeX: 20, treeY: 35, targetAngle: -40, tolerance: 15 },
    { id: 1, x: 50, y: 65, name: "かげ石 B", treeX: 45, treeY: 40, targetAngle: 15, tolerance: 15 },
    { id: 2, x: 75, y: 50, name: "かげ石 C", treeX: 78, treeY: 30, targetAngle: 45, tolerance: 15 }
  ];

  // Helper sound synthesizers
  const playSfx = (type: "cloud" | "umbrella" | "walk" | "cheer" | "fail") => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      if (type === "cloud") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.6);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } else if (type === "umbrella") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(350, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(450, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "walk") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(250, ctx.currentTime);
        osc.frequency.setValueAtTime(350, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "cheer") {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.8);
        osc2.stop(ctx.currentTime + 0.8);
      } else if (type === "fail") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {}
  };

  // Determine if a stone is covered by a shadow
  const isStoneCovered = (stoneId: number) => {
    if (isCloudActive) return true; // cloud covers everything!
    if (isUmbrellaActive && stoneId === 1) return true; // umbrella covers middle stone!

    const stone = stones[stoneId];
    // check if current sun angle aligns tree shadow with stone
    const diff = Math.abs(sunAngle - stone.targetAngle);
    return diff <= stone.tolerance;
  };

  // Triggered when Bluey/Bingo attempts to walk
  const handleWalk = async () => {
    if (gameState !== "idle") return;
    setGameState("walking");
    setMessage("トコトコトコ... かげを踏んでわたれるかな？");

    // Walk stone-by-stone on a loop with setTimeout
    let step = 0;
    const interval = setInterval(() => {
      // Check if current step's stone is covered
      if (isStoneCovered(step)) {
        playSfx("walk");
        step += 1;
        setCurrentStep(step);
        
        if (step === 3) {
          // Reached Chilli & Cupcakes!
          clearInterval(interval);
          setGameState("success");
          setScore((s) => s + 1);
          setMessage("おめでとう！パパの芝生をクリアして、チリお母さんのカップケーキを手に入れたよ！やったー！");
          playSfx("cheer");
        }
      } else {
        // Step on sunny hot lava!
        clearInterval(interval);
        setGameState("fail");
        setMessage("アチチチー！日向（ひなた）を踏んじゃった！太陽をうごかして、もういちど挑戦しよう！");
        playSfx("fail");
      }
    }, 1200);
  };

  const resetGame = () => {
    setGameState("idle");
    setCurrentStep(0);
    setIsCloudActive(false);
    setIsUmbrellaActive(false);
    setSunAngle(0);
    setMessage("太陽のスライダーをうごかして、かげをのばそう！芝生（しばふ）は太陽があたってアチチだよ！");
  };

  const triggerCloud = () => {
    if (gameState !== "idle") return;
    playSfx("cloud");
    setIsCloudActive(true);
    setMessage("大きな雲をよんで太陽をかくしたよ！かげが広がってどこでも歩けるようになったよ！急いでわたろう！");
    
    // Cloud covers ground for 6 seconds
    setTimeout(() => {
      setIsCloudActive(false);
    }, 6000);
  };

  const triggerUmbrella = () => {
    if (gameState !== "idle") return;
    playSfx("umbrella");
    setIsUmbrellaActive(!isUmbrellaActive);
    if (!isUmbrellaActive) {
      setMessage("お庭のパラソル（傘）をひらいたよ！真ん中の『かげ石 B』にかげができたよ！");
    } else {
      setMessage("パラソルを閉じたよ！");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 max-w-lg mx-auto h-full">
      {/* Title block */}
      <div className="text-center mb-2">
        <h2 className="text-2xl font-bold text-green-600 flex items-center justify-center gap-1.5">
          🌳 かげの国 (Shadowlands) 🌳
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          太陽をうごかして木の影をのばそう！影だけをふんで、お母さんのカップケーキをゲットできるかな？
        </p>
      </div>

      {/* Board parameters indicator */}
      <div className="flex justify-between items-center w-full px-4 py-2 bg-green-50 rounded-2xl border-2 border-green-100 mb-2.5 shadow-inner">
        <div className="text-xs font-bold text-green-800 flex items-center gap-1">
          <Trophy className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>クリアした回数: {score}</span>
        </div>
        <div className="text-xs font-bold text-gray-500 flex items-center gap-1">
          <Sun className="w-4 h-4 text-orange-400" />
          <span>現在の時間帯: {sunAngle < -20 ? "朝 10:00" : sunAngle > 20 ? "夕方 16:00" : "お昼 12:00"}</span>
        </div>
      </div>

      {/* Main Grid Graphic Board */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-sky-200 to-green-100 rounded-3xl border-4 border-green-400 shadow-lg overflow-hidden select-none">
        
        {/* Dynamic Sunlight overlay layer */}
        <div 
          className="absolute inset-0 bg-yellow-400 transition-opacity duration-300 pointer-events-none"
          style={{ opacity: isCloudActive ? 0.05 : 0.18 }}
        />

        {/* Start Gate Area (Left side) */}
        <div className="absolute left-2 bottom-6 bg-amber-400/30 rounded-2xl p-2 border-2 border-amber-300 text-center flex flex-col items-center pointer-events-none">
          <span className="text-[10px] font-extrabold text-amber-950 block bg-amber-200 px-1.5 rounded-full mb-1">スタート</span>
          <CharacterSVG character="bluey" pose="excited" className="w-11 h-11" />
        </div>

        {/* Goal Picnic Blanket Area (Right side) */}
        <div className="absolute right-2 bottom-6 bg-rose-400/30 rounded-2xl p-2 border-2 border-rose-300 text-center flex flex-col items-center pointer-events-none">
          <span className="text-[10px] font-extrabold text-rose-950 block bg-rose-200 px-1.5 rounded-full mb-1">ゴール！</span>
          <div className="relative flex items-center justify-center">
            <span className="text-2xl z-10 animate-bounce">🧁</span>
            <div className="absolute -inset-1 bg-white/70 rounded-full blur-xs" />
          </div>
          <span className="text-[8px] font-bold text-rose-800 mt-1">Chilli Mum</span>
        </div>

        {/* Stepping Stones & Trees */}
        {stones.map((stone) => {
          const covered = isStoneCovered(stone.id);
          
          // Calculate shadow offset relative to sunAngle
          const shadowXOffset = -sunAngle * 0.45;
          const shadowYOffset = Math.abs(sunAngle) * 0.15 + 14; // shadow gets longer as angle moves from 0 (noon)
          
          return (
            <React.Fragment key={stone.id}>
              {/* Dynamic Tree Shadow */}
              <div 
                className="absolute transition-all duration-300 pointer-events-none origin-top rounded-full bg-slate-800/40 mix-blend-multiply blur-xs"
                style={{
                  left: `${stone.treeX + shadowXOffset}%`,
                  top: `${stone.treeY + shadowYOffset}%`,
                  width: `${covered ? "64px" : "48px"}`,
                  height: `${covered ? "48px" : "36px"}`,
                  transform: `translateX(-50%) skewX(${sunAngle * 0.6}deg)`,
                  zIndex: 2,
                }}
              />

              {/* Wooden Tree */}
              <div 
                className="absolute text-center z-10 cursor-pointer pointer-events-none"
                style={{ left: `${stone.treeX}%`, top: `${stone.treeY}%`, transform: "translateX(-50%)" }}
              >
                <div className="w-10 h-10 bg-emerald-600 rounded-full border-2 border-emerald-700 flex items-center justify-center text-xs shadow-md">
                  🌳
                </div>
                <div className="w-2 h-4 bg-amber-800 mx-auto" />
              </div>

              {/* Stepping Stone spot */}
              <div
                className="absolute rounded-full border-2 transition-all duration-300 flex items-center justify-center"
                style={{
                  left: `${stone.x}%`,
                  top: `${stone.y}%`,
                  width: "44px",
                  height: "32px",
                  transform: "translate(-50%, -50%)",
                  backgroundColor: covered ? "rgba(71, 85, 105, 0.9)" : "rgba(251, 191, 36, 0.8)", // Slate/Grey when shadowed, hot Gold when sun hits
                  borderColor: covered ? "#334155" : "#D97706",
                  color: covered ? "#FFFFFF" : "#78350F",
                  boxShadow: covered ? "inset 0 2px 4px rgba(0,0,0,0.4)" : "0 4px 6px rgba(0,0,0,0.15)",
                }}
              >
                {covered ? (
                  <Check className="w-4 h-4 text-green-400 stroke-[3]" />
                ) : (
                  <span className="text-[10px] font-bold">アチチ</span>
                )}
              </div>
            </React.Fragment>
          );
        })}

        {/* Animated Little Cloud */}
        {isCloudActive && (
          <motion.div
            initial={{ x: "-100%", y: 20 }}
            animate={{ x: "120%" }}
            transition={{ duration: 6, ease: "linear" }}
            className="absolute z-30 pointer-events-none flex flex-col items-center"
          >
            <div className="w-28 h-12 bg-white rounded-full shadow-lg border border-sky-100 flex items-center justify-center p-1 opacity-90">
              <Cloud className="w-6 h-6 text-sky-300 mr-1" />
              <span className="text-[10px] font-bold text-sky-500">くもさんが日かげをくれたよ</span>
            </div>
          </motion.div>
        )}

        {/* Umbrella shade object */}
        {isUmbrellaActive && (
          <div 
            className="absolute z-10 text-center pointer-events-none"
            style={{ left: "50%", top: "45%", transform: "translateX(-50%)" }}
          >
            <div className="w-20 h-8 bg-rose-500 rounded-t-full border border-rose-600 flex items-center justify-center text-xs text-white font-extrabold shadow-md">
              ⛱️ パラソル
            </div>
            <div className="w-1 h-14 bg-zinc-400 mx-auto" />
            
            {/* Parasol Shadow on Stone 1 */}
            <div className="absolute top-14 left-1/2 -translate-x-1/2 w-16 h-8 bg-slate-800/35 rounded-full blur-xs pointer-events-none -z-10" />
          </div>
        )}

        {/* Active Traveling Dog figure representing player position */}
        {gameState === "walking" && (
          <motion.div
            className="absolute z-40 pointer-events-none flex flex-col items-center justify-center"
            animate={{
              left: `${
                currentStep === 0 ? 15 :
                currentStep === 1 ? 25 :
                currentStep === 2 ? 50 :
                currentStep === 3 ? 75 : 85
              }%`,
              top: `${
                currentStep === 0 ? 75 :
                currentStep === 1 ? 55 :
                currentStep === 2 ? 65 :
                currentStep === 3 ? 50 : 75
              }%`,
              scale: [1, 1.15, 1], // bouncing walking hop
            }}
            transition={{ duration: 1, ease: "easeInOut" }}
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <CharacterSVG character="bingo" pose="playful" className="w-10 h-10" />
            <div className="bg-slate-900/60 text-white rounded-full px-1.5 py-0.5 text-[8px] mt-1">
              ビンゴ
            </div>
          </motion.div>
        )}

        {/* Success / Fail / Welcome Panel overlays */}
        {gameState === "success" && (
          <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-white text-center pointer-events-auto z-40">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-5 border-4 border-emerald-400 text-gray-800 shadow-xl max-w-xs flex flex-col items-center gap-3"
            >
              <div className="text-4xl animate-bounce">🧁🎉</div>
              <h3 className="text-xl font-bold text-emerald-500">やったー！大せいこう！</h3>
              <p className="text-xs text-gray-500">
                お父さんの芝生のひなたをふまずに、おいしいカップケーキをもらえたよ！
              </p>
              <button
                onClick={resetGame}
                className="mt-1 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-full text-xs shadow-md transition"
                id="btn_retry_shadowlands"
              >
                もう一かい遊ぶ！
              </button>
            </motion.div>
          </div>
        )}

        {gameState === "fail" && (
          <div className="absolute inset-0 bg-orange-950/45 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-white text-center pointer-events-auto z-40">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-5 border-4 border-orange-400 text-gray-800 shadow-xl max-w-xs flex flex-col items-center gap-3"
            >
              <div className="text-4xl animate-shake">🔥🐕</div>
              <h3 className="text-lg font-bold text-orange-500">ひなたでアチチ！</h3>
              <p className="text-xs text-gray-500">
                おひさまがあたっている芝生をふんじゃった！太陽をうごかすか、お助けアイテムを使おう！
              </p>
              <button
                onClick={resetGame}
                className="mt-1 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold rounded-full text-xs shadow-md transition"
                id="btn_reset_shadowlands"
              >
                やりなおす
              </button>
            </motion.div>
          </div>
        )}

        {/* Narrative Box */}
        <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-xs rounded-2xl p-2 border border-green-200 shadow-sm text-[10px] text-gray-700 font-bold leading-relaxed">
          📢 {message}
        </div>
      </div>

      {/* Sun angle Slider controls */}
      <div className="w-full mt-3 p-3 bg-white rounded-2xl border-2 border-green-100 shadow-sm flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs text-gray-500 font-extrabold px-1">
          <span className="flex items-center gap-1 text-orange-500">
            🌅 朝 10:00 (左にかげ)
          </span>
          <span className="flex items-center gap-1 text-amber-500">
            ☀️ お昼 12:00
          </span>
          <span className="flex items-center gap-1 text-red-500">
            🌇 夕方 16:00 (右にかげ)
          </span>
        </div>
        
        <input
          type="range"
          min="-50"
          max="50"
          value={sunAngle}
          disabled={gameState !== "idle"}
          onChange={(e) => setSunAngle(parseInt(e.target.value, 10))}
          className="w-full h-3 bg-gradient-to-r from-orange-200 via-amber-200 to-red-200 rounded-lg appearance-none cursor-pointer accent-orange-500 disabled:opacity-40"
          id="sun_angle_slider"
        />
      </div>

      {/* Action panel & Special items */}
      <div className="w-full mt-3 flex gap-2">
        {/* Walk Trigger */}
        <button
          onClick={handleWalk}
          disabled={gameState !== "idle"}
          className="flex-2 py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-extrabold text-sm rounded-2xl shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer disabled:cursor-not-allowed"
          id="btn_walk_shadowlands"
        >
          <Play className="w-4 h-4 fill-current" /> すすむ！(Walk)
        </button>

        {/* Special Help Item 1: Cloud */}
        <button
          onClick={triggerCloud}
          disabled={gameState !== "idle" || isCloudActive}
          className="flex-1 py-3 bg-sky-100 hover:bg-sky-200 disabled:bg-gray-100 text-sky-700 font-bold text-[11px] rounded-2xl border border-sky-200 shadow-sm flex flex-col items-center justify-center gap-0.5 transition cursor-pointer disabled:cursor-not-allowed"
          id="btn_shadowlands_cloud"
        >
          <Cloud className="w-4 h-4 text-sky-500" />
          <span>くもをよぶ</span>
        </button>

        {/* Special Help Item 2: Umbrella */}
        <button
          onClick={triggerUmbrella}
          disabled={gameState !== "idle"}
          className={`flex-1 py-3 font-bold text-[11px] rounded-2xl border shadow-sm flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
            isUmbrellaActive
              ? "bg-rose-500 text-white border-rose-600"
              : "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
          }`}
          id="btn_shadowlands_umbrella"
        >
          <span className="text-base leading-none">⛱️</span>
          <span>パラソル</span>
        </button>
      </div>
    </div>
  );
};
