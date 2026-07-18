import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, RefreshCw, Volume2, VolumeX, HelpCircle } from "lucide-react";
import { CharacterSVG } from "./CharacterSVG";

interface AccessoriesState {
  glasses: boolean;
  tutu: boolean;
  hat: boolean;
  mustache: boolean;
}

export const MagicXylophone: React.FC = () => {
  const [isFrozen, setIsFrozen] = useState(false);
  const [banditPose, setBanditPose] = useState<"happy" | "excited" | "playful" | "thinking" | "silly">("happy");
  const [accessories, setAccessories] = useState<AccessoriesState>({
    glasses: false,
    tutu: false,
    hat: false,
    mustache: false,
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dialogue, setDialogue] = useState("まほうの木琴をタップして、お父さん（バンディット）をフリーズさせよう！");

  // Xylophone notes configs
  const xylophoneKeys = [
    { note: "C", frequency: 261.63, color: "bg-red-500 shadow-red-700/50", label: "ド" },
    { note: "D", frequency: 293.66, color: "bg-orange-500 shadow-orange-700/50", label: "レ" },
    { note: "E", frequency: 329.63, color: "bg-yellow-400 shadow-yellow-600/50", label: "ミ" },
    { note: "F", frequency: 349.23, color: "bg-green-500 shadow-green-700/50", label: "ファ" },
    { note: "G", frequency: 392.00, color: "bg-teal-500 shadow-teal-700/50", label: "ソ" },
    { note: "A", frequency: 440.00, color: "bg-blue-500 shadow-blue-700/50", label: "ラ" },
    { note: "B", frequency: 493.88, color: "bg-purple-500 shadow-purple-700/50", label: "シ" },
    { note: "C2", frequency: 523.25, color: "bg-pink-500 shadow-pink-700/50", label: "ド" },
  ];

  // Play rich bell chimes using FM Synthesis or Sine oscillators
  const playXylophoneTone = (freq: number) => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // We'll combine a fundamental sine wave with a higher chime overtone for realism!
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, ctx.currentTime);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime); // chime harmonic

      gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start();
      osc2.start();

      osc1.stop(ctx.currentTime + 1.2);
      osc2.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn("Xylophone audio error:", e);
    }
  };

  const playUnfreezeSound = () => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  };

  const handleKeyTap = (key: typeof xylophoneKeys[0]) => {
    playXylophoneTone(key.frequency);

    if (!isFrozen) {
      // Freeze Dad!
      setIsFrozen(true);
      
      // Randomize his frozen pose to keep it super fun and surprising!
      const poses: Array<"happy" | "excited" | "playful" | "thinking" | "silly"> = [
        "happy", "excited", "playful", "thinking", "silly"
      ];
      const randomPose = poses[Math.floor(Math.random() * poses.length)];
      setBanditPose(randomPose);

      // Select funny commentary
      const reactions = {
        happy: "お父さん、クッキーを食べようとしたまま固まっちゃった！",
        excited: "お父さん、ダンスの途中でフリーズ！今がチャンス！",
        playful: "お父さんがお尻フリフリしたポーズでピタッ！",
        thinking: "お父さん、変なカオで考え事しながら固まってる！",
        silly: "お父さんがアッカンベーの変顔で止まったぞー！"
      };
      setDialogue(reactions[randomPose]);
    } else {
      // If already frozen, make a funny ring and shake him!
      setDialogue("「コラー！フリーズしてるのに木琴を鳴らすなー！」（お父さんが動きたそうにしている）");
    }
  };

  const handleUnfreeze = () => {
    playUnfreezeSound();
    setIsFrozen(false);
    
    // Funny feedback after unfreezing dressed-up Dad
    const activeAccs = Object.entries(accessories)
      .filter(([_, active]) => active)
      .map(([name]) => name);

    if (activeAccs.length === 0) {
      setDialogue("「あー、やっと動けた！もう木琴は隠しちゃうぞー！」");
    } else {
      let desc = "お父さんは";
      if (accessories.hat) desc += "【王様の王冠】";
      if (accessories.glasses) desc += "【へんてこメガネ】";
      if (accessories.mustache) desc += "【おひげ】";
      if (accessories.tutu) desc += "【ピンクのチュチュ】";
      desc += "をつけたまま踊りだした！「おいおい、なんだこの格好はー！」";
      setDialogue(desc);
    }
  };

  const toggleAccessory = (acc: keyof AccessoriesState) => {
    if (!isFrozen) {
      setDialogue("「動いてる時はお着替えできないよ！木琴を鳴らしてフリーズさせてね！」");
      return;
    }
    setAccessories((prev) => ({
      ...prev,
      [acc]: !prev[acc],
    }));
  };

  const clearAllAccessories = () => {
    setAccessories({
      glasses: false,
      tutu: false,
      hat: false,
      mustache: false,
    });
    setDialogue("お着替えをぜんぶはずしたよ！");
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 max-w-lg mx-auto h-full">
      {/* Game Header */}
      <div className="text-center mb-2">
        <h2 className="text-2xl font-bold text-amber-600 flex items-center justify-center gap-1">
          🪄 まほうの木琴 (Magic Xylophone) 🪄
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          木琴をならすと、お父さん（パパ）がピタッと固まるよ！おもしろいお着替えをさせてあそぼう！
        </p>
      </div>

      {/* Control row */}
      <div className="flex justify-between items-center w-full px-4 py-2 bg-amber-50 rounded-2xl border-2 border-amber-100 mb-3 shadow-inner text-xs">
        <span className="text-amber-800 font-bold">音：{soundEnabled ? "ON" : "OFF"}</span>
        <div className="flex gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="px-2.5 py-1 rounded-full hover:bg-amber-200 transition bg-white border border-amber-200 text-amber-600 font-bold"
            id="toggle_sound_xylophone"
          >
            おとを切りかえる
          </button>
        </div>
      </div>

      {/* Stage Backdrop & Character View */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-orange-100 via-orange-50 to-amber-100 rounded-3xl overflow-hidden border-4 border-amber-400 shadow-md flex flex-col items-center justify-center p-4">
        {/* Living Room Background elements (stylized vector) */}
        <div className="absolute bottom-0 inset-x-0 h-10 bg-amber-200/50" />
        <div className="absolute top-10 left-12 w-24 h-24 bg-orange-200/20 rounded-full blur-xl pointer-events-none" />
        
        {/* Animated Pose Bandit */}
        <div className="relative flex items-center justify-center h-48 w-48 mt-[-10px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={banditPose + (isFrozen ? "_frozen" : "_moving")}
              initial={isFrozen ? { scale: 0.95 } : { y: 0 }}
              animate={
                isFrozen
                  ? { scale: [1, 1.02, 1], rotate: [0, -1, 1, 0] } // very subtle ice wobble
                  : {
                      y: [0, -12, 0],
                      rotate: [-2, 2, -2],
                    }
              }
              transition={
                isFrozen
                  ? { duration: 2, repeat: Infinity }
                  : { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
              }
              className="relative cursor-pointer"
            >
              {/* Frozen Ice Sparkle Frame */}
              {isFrozen && (
                <div className="absolute -inset-4 bg-sky-200/30 rounded-3xl border-2 border-sky-300 animate-pulse flex items-center justify-center pointer-events-none z-10">
                  <Sparkles className="absolute top-0 left-0 w-5 h-5 text-sky-400 animate-bounce" />
                  <Sparkles className="absolute bottom-0 right-0 w-5 h-5 text-sky-400 animate-bounce" />
                </div>
              )}
              
              <CharacterSVG
                character="bandit"
                pose={banditPose}
                className="w-44 h-44"
                accessories={accessories}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Unfreeze Action Button overlay */}
        {isFrozen && (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={handleUnfreeze}
            className="absolute top-4 right-4 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 active:scale-95 text-white font-extrabold text-sm rounded-full shadow-lg border-2 border-white flex items-center gap-1.5 z-20 cursor-pointer"
            id="btn_unfreeze_bandit"
          >
            🏃 うごかす (Unfreeze!)
          </motion.button>
        )}

        {/* Dialogue Bubble */}
        <div className="absolute top-4 left-4 right-20 bg-white/90 backdrop-blur-xs rounded-2xl p-2.5 border border-amber-200 shadow-sm pointer-events-none text-[11px] text-gray-700 font-bold leading-normal">
          💬 {dialogue}
        </div>
      </div>

      {/* Dress Up accessories board */}
      <div className="w-full mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 px-1">
        <button
          onClick={() => toggleAccessory("hat")}
          className={`px-3 py-2.5 rounded-2xl font-bold text-xs border-2 transition-all flex flex-col items-center gap-1 ${
            accessories.hat && isFrozen
              ? "bg-amber-400 text-amber-950 border-amber-500 shadow-inner"
              : "bg-white hover:bg-amber-50 text-gray-700 border-amber-200 shadow-sm"
          }`}
          id="btn_acc_hat"
        >
          <span className="text-lg">👑</span>
          <span>王様の王冠</span>
        </button>

        <button
          onClick={() => toggleAccessory("glasses")}
          className={`px-3 py-2.5 rounded-2xl font-bold text-xs border-2 transition-all flex flex-col items-center gap-1 ${
            accessories.glasses && isFrozen
              ? "bg-amber-400 text-amber-950 border-amber-500 shadow-inner"
              : "bg-white hover:bg-amber-50 text-gray-700 border-amber-200 shadow-sm"
          }`}
          id="btn_acc_glasses"
        >
          <span className="text-lg">🕶️</span>
          <span>へんてこメガネ</span>
        </button>

        <button
          onClick={() => toggleAccessory("mustache")}
          className={`px-3 py-2.5 rounded-2xl font-bold text-xs border-2 transition-all flex flex-col items-center gap-1 ${
            accessories.mustache && isFrozen
              ? "bg-amber-400 text-amber-950 border-amber-500 shadow-inner"
              : "bg-white hover:bg-amber-50 text-gray-700 border-amber-200 shadow-sm"
          }`}
          id="btn_acc_mustache"
        >
          <span className="text-lg">🧔</span>
          <span>おもしろおヒゲ</span>
        </button>

        <button
          onClick={() => toggleAccessory("tutu")}
          className={`px-3 py-2.5 rounded-2xl font-bold text-xs border-2 transition-all flex flex-col items-center gap-1 ${
            accessories.tutu && isFrozen
              ? "bg-amber-400 text-amber-950 border-amber-500 shadow-inner"
              : "bg-white hover:bg-amber-50 text-gray-700 border-amber-200 shadow-sm"
          }`}
          id="btn_acc_tutu"
        >
          <span className="text-lg">👗</span>
          <span>ピンクのチュチュ</span>
        </button>
      </div>

      {/* Clear Clothing / Pose button */}
      {isFrozen && (
        <button
          onClick={clearAllAccessories}
          className="mt-3 text-xs text-red-500 font-bold hover:underline flex items-center gap-1"
          id="btn_clear_accessories"
        >
          <RefreshCw className="w-3.5 h-3.5" /> お着替えをリセットする
        </button>
      )}

      {/* Colorful Interactive Xylophone */}
      <div className="w-full mt-4 bg-[#451e01] rounded-3xl p-4 pt-6 pb-4 shadow-xl border-t-4 border-[#5b2902] border-b-8 border-[#2d1401]">
        {/* Xylophone sound board layout */}
        <div className="relative flex justify-between items-stretch gap-1.5 h-32 w-full">
          {/* Wood rail guides */}
          <div className="absolute top-4 left-0 right-0 h-3 bg-[#1f0d01] rounded-full pointer-events-none" />
          <div className="absolute bottom-4 left-0 right-0 h-3 bg-[#1f0d01] rounded-full pointer-events-none" />

          {xylophoneKeys.map((key, index) => {
            // Keys shrink slightly in height as frequency rises
            const heightPercent = 100 - index * 4;

            return (
              <motion.button
                key={index}
                onClick={() => handleKeyTap(key)}
                whileTap={{ scale: 0.93, y: 2 }}
                style={{ height: `${heightPercent}%` }}
                className={`flex-1 rounded-xl shadow-md border-x border-white/20 relative flex flex-col items-center justify-between py-3 cursor-pointer select-none active:brightness-95 transition-all ${key.color}`}
                id={`xylophone_key_${key.note}`}
              >
                {/* Silver nail/screw top */}
                <div className="w-2.5 h-2.5 bg-zinc-300 rounded-full border border-zinc-400 flex items-center justify-center">
                  <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                </div>

                {/* Key Label */}
                <span className="text-white text-base font-extrabold drop-shadow-md select-none pointer-events-none">
                  {key.label}
                </span>

                {/* Silver nail/screw bottom */}
                <div className="w-2.5 h-2.5 bg-zinc-300 rounded-full border border-zinc-400 flex items-center justify-center">
                  <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
