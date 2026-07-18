import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Gamepad2, Info } from "lucide-react";
import { KeepyUppy } from "./components/KeepyUppy";
import { MagicXylophone } from "./components/MagicXylophone";
import { Shadowlands } from "./components/Shadowlands";
import { CharacterChat } from "./components/CharacterChat";
import { CharacterSVG } from "./components/CharacterSVG";
import { GameTab } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<GameTab>("home");
  const [showGuide, setShowGuide] = useState(false);

  // Sound cue for tab switching
  const playTabSfx = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {}
  };

  const handleTabChange = (tab: GameTab) => {
    playTabSfx();
    setActiveTab(tab);
  };

  // Rendering active panel
  const renderContent = () => {
    switch (activeTab) {
      case "keepy-uppy":
        return <KeepyUppy />;
      case "magic-xylophone":
        return <MagicXylophone />;
      case "shadowlands":
        return <Shadowlands />;
      case "chat":
        return <CharacterChat />;
      default:
        return renderHomeDashboard();
    }
  };

  const renderHomeDashboard = () => {
    return (
      <div className="flex flex-col gap-5 px-1 max-w-md mx-auto">
        {/* Animated Greeting Card */}
        <div className="bg-gradient-to-r from-sky-400 to-indigo-500 rounded-3xl p-5 text-white shadow-md relative overflow-hidden flex items-center justify-between">
          <div className="absolute right-0 bottom-0 opacity-15 text-9xl select-none pointer-events-none">
            🐕
          </div>
          <div className="flex-1 pr-4 z-10">
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-xs rounded-full px-2.5 py-0.5 text-[10px] font-black w-fit mb-2">
              <Sparkles className="w-3 h-3 text-amber-200 fill-amber-200" />
              <span>いっしょにあそぼう！</span>
            </div>
            <h2 className="text-xl font-black leading-tight">
              ブルーイ＆ビンゴの<br />わくわくアドベンチャー
            </h2>
            <p className="text-[10px] text-white/80 mt-1.5 leading-relaxed font-bold">
              テレビアニメ「ブルーイ」に登場する大人気ゲームが、ぜんぶ遊べる楽しいおもちゃばこアプリだよ！
            </p>
          </div>
          {/* Animated Bluey/Bingo SVG side-by-side */}
          <div className="flex flex-col items-center gap-1 relative w-20 h-20 bg-white/25 rounded-full p-2 border border-white/40 shadow-inner">
            <CharacterSVG character="bluey" pose="excited" className="w-14 h-14" />
          </div>
        </div>

        {/* Playable Games list header */}
        <h3 className="text-xs font-black text-indigo-900 tracking-wider flex items-center gap-1.5 px-1">
          <Gamepad2 className="w-4 h-4 text-indigo-500" />
          <span>どのおもちゃで遊ぶ？ (ゲームをえらぶ)</span>
        </h3>

        {/* Game Menu Buttons Grid */}
        <div className="grid grid-cols-1 gap-3">
          
          {/* Game 1: Keepy Uppy */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleTabChange("keepy-uppy")}
            className="p-3.5 bg-white hover:bg-sky-50 rounded-3xl border-3 border-sky-200 shadow-sm text-left flex items-center gap-4 cursor-pointer"
            id="btn_home_keepy_uppy"
          >
            <div className="text-4xl p-2 bg-sky-100 rounded-2xl">🎈</div>
            <div className="flex-1 leading-tight">
              <span className="text-xs text-sky-400 font-extrabold block uppercase tracking-wider">
                Keepy Uppy
              </span>
              <span className="text-base font-black text-sky-950 block mt-0.5">
                キーピーアップ（風船おとし）
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                風船をタップして、地面におとさないようにずーっと浮かせるゲームだよ！
              </span>
            </div>
          </motion.button>

          {/* Game 2: Magic Xylophone */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleTabChange("magic-xylophone")}
            className="p-3.5 bg-white hover:bg-amber-50 rounded-3xl border-3 border-amber-200 shadow-sm text-left flex items-center gap-4 cursor-pointer"
            id="btn_home_magic_xylophone"
          >
            <div className="text-4xl p-2 bg-amber-100 rounded-2xl">🪄</div>
            <div className="flex-1 leading-tight">
              <span className="text-xs text-amber-500 font-extrabold block uppercase tracking-wider">
                Magic Xylophone
              </span>
              <span className="text-base font-black text-amber-950 block mt-0.5">
                まほうの木琴（フリーズごっこ）
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                木琴を鳴らしてお父さんをフリーズさせ、おもしろいお着替えをさせよう！
              </span>
            </div>
          </motion.button>

          {/* Game 3: Shadowlands */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleTabChange("shadowlands")}
            className="p-3.5 bg-white hover:bg-green-50 rounded-3xl border-3 border-green-200 shadow-sm text-left flex items-center gap-4 cursor-pointer"
            id="btn_home_shadowlands"
          >
            <div className="text-4xl p-2 bg-green-100 rounded-2xl">🌳</div>
            <div className="flex-1 leading-tight">
              <span className="text-xs text-green-500 font-extrabold block uppercase tracking-wider">
                Shadowlands
              </span>
              <span className="text-base font-black text-green-950 block mt-0.5">
                かげの国（影踏みパズル）
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                お日さまの角度をうごかして影をのばし、安全な影の道を作って歩こう！
              </span>
            </div>
          </motion.button>

          {/* Game 4: Adventure AI Chat */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleTabChange("chat")}
            className="p-3.5 bg-white hover:bg-indigo-50 rounded-3xl border-3 border-indigo-200 shadow-sm text-left flex items-center gap-4 cursor-pointer"
            id="btn_home_chat"
          >
            <div className="text-4xl p-2 bg-indigo-100 rounded-2xl">💬</div>
            <div className="flex-1 leading-tight">
              <span className="text-xs text-indigo-500 font-extrabold block uppercase tracking-wider">
                AI Adventure Chat
              </span>
              <span className="text-base font-black text-indigo-950 block mt-0.5">
                キャラクターとおしゃべりごっこ
              </span>
              <span className="text-[10px] text-gray-500 block mt-1">
                ブルーイ、ビンゴ、お父さん、お母さんとお話しして自由にお出かけしよう！
              </span>
            </div>
          </motion.button>

        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-amber-50/40 text-slate-800 font-sans pb-16 relative">
      
      {/* Decorative top rainbow border */}
      <div className="h-2 w-full bg-gradient-to-r from-red-400 via-orange-400 via-yellow-400 via-green-400 via-sky-400 to-purple-400" />

      {/* Main Header Brand Nav */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-amber-100 px-4 py-3 shadow-xs">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div 
            onClick={() => handleTabChange("home")}
            className="flex items-center gap-2 cursor-pointer select-none"
            id="nav_brand_title"
          >
            <span className="text-2xl leading-none">🐾</span>
            <div>
              <h1 className="text-base font-black text-indigo-900 tracking-tight leading-none">
                ブルーイ＆ビンゴ
              </h1>
              <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mt-0.5">
                ★ わくわくアドベンチャー ★
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="p-2 rounded-full hover:bg-gray-100 transition text-gray-500"
              id="btn_toggle_guide"
            >
              <Info className="w-5 h-5" />
            </button>
            {activeTab !== "home" && (
              <button
                onClick={() => handleTabChange("home")}
                className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold text-xs rounded-full shadow-sm transition"
                id="btn_back_home"
              >
                🏠 おうち
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Instruction Guide Overlay Modal */}
      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 pointer-events-auto"
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 15 }}
              className="bg-white rounded-3xl p-6 border-4 border-indigo-400 text-gray-800 shadow-2xl max-w-sm flex flex-col gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-3xl text-center">🐕🐾✨</div>
              <h3 className="text-lg font-black text-indigo-950 text-center">遊びかたのご案内</h3>
              <div className="text-xs text-gray-600 space-y-2.5 leading-relaxed font-bold">
                <p>
                  🎈 <strong>キーピーアップ:</strong> 風船をタップして浮かせるミニゲーム！お部屋や風に気をつけて、ハイスコアを狙おう！
                </p>
                <p>
                  🪄 <strong>まほうの木琴:</strong> 好きな音色のキーをならすとパパが固まるよ！かわいいメガネやチュチュをつけちゃおう！
                </p>
                <p>
                  🌳 <strong>かげの国:</strong> 太陽スライダーをひっぱって、木の影をのばそう。影の上を歩いて、ケーキのあるゴールまでいくパズルだよ。
                </p>
                <p>
                  💬 <strong>おしゃべり:</strong> お気に入りのキャラクターを選んでね。選択肢ボタンを押すだけで、AIのブルーイたちとオリジナルストーリーがつくれて、本当におしゃべりしている感覚で遊べるよ！
                </p>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="mt-3 w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold text-xs rounded-full shadow-md transition"
                id="btn_close_guide"
              >
                わかった！
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Dynamic Stage Content */}
      <main className="max-w-lg mx-auto p-4 relative">
        <div key={activeTab}>
          {renderContent()}
        </div>
      </main>

      {/* Bottom Footer Credits */}
      <footer className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
        <span className="text-[9px] font-black text-slate-400/70 tracking-widest uppercase">
          ★ Bluey & Bingo Children Adventure Applet ★
        </span>
      </footer>

    </div>
  );
}
