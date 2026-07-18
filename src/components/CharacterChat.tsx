import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, MessageCircle, RefreshCw, AlertCircle, Volume2, VolumeX } from "lucide-react";
import { CharacterSVG } from "./CharacterSVG";
import { ChatMessage, BlueyCharacter } from "../types";

export const CharacterChat: React.FC = () => {
  const [selectedChar, setSelectedChar] = useState<BlueyCharacter>("bluey");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isGeminiAvailable, setIsGeminiAvailable] = useState(true);
  const [devWarning, setDevWarning] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Play dialogue blip sfx
  const playDialogueSfx = (pose?: string) => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (pose === "excited") {
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
      } else {
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
      }
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  };

  // Check if server-side Gemini key is present on load
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        setIsGeminiAvailable(data.geminiConfigured);
        if (!data.geminiConfigured) {
          setDevWarning(true);
        }
      } catch (e) {
        setIsGeminiAvailable(false);
        setDevWarning(true);
      }
    };
    checkHealth();
  }, []);

  // Initialize conversation with selected character
  useEffect(() => {
    // Clear old messages and load greeting
    setMessages([]);
    loadInitialGreeting(selectedChar);
  }, [selectedChar]);

  // Scroll to bottom when messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const loadInitialGreeting = async (char: BlueyCharacter) => {
    setIsLoading(true);
    
    // Default fallback messages in case Gemini isn't ready
    const localGreetings: Record<BlueyCharacter, ChatMessage> = {
      bluey: {
        role: "character",
        text: "わーい！ブルーイだよ！今日は何をして遊ぼうか？お庭に秘密基地をつくる？それとも魔法の木琴でお父さんをおどろかせちゃう？",
        characterPose: "excited",
        choices: ["お庭に秘密基地をつくる！", "魔法の木琴でお父さんをおどろかす！", "キーピーアップをする！"]
      },
      bingo: {
        role: "character",
        text: "にひひ！ビンゴだよぉ。ねえねえ、お部屋をおばあちゃんごっこのお家にする？それとも、パパをお馬さんにしてお散歩いく？",
        characterPose: "happy",
        choices: ["おばあちゃんごっこ！", "お父さんお馬さんでお散歩！", "お花にお水をあげる！"]
      },
      bandit: {
        role: "character",
        text: "よーし相棒！お父さん（バンディット）だぞ。今日はなにする？お父さんをお馬さんにして乗るか？それともソファーでごろごろする？",
        characterPose: "playful",
        choices: ["パパお馬さんに乗る！", "ソファーでくすぐり合戦！", "秘密のダンボール迷路を作る！"]
      },
      chilli: {
        role: "character",
        text: "あら、こんにちは！お母さん（チリ）よ。今日はとってもいいお天気ね。お庭でピクニックをする？それともお部屋でお絵かきしましょうか？",
        characterPose: "happy",
        choices: ["お庭でピクニックをする！", "お部屋でお絵かきをする！", "影踏み（かげのくに）であそぶ！"]
      }
    };

    if (!isGeminiAvailable) {
      // Use canned local greeting directly
      setTimeout(() => {
        setMessages([localGreetings[char]]);
        setIsLoading(false);
        playDialogueSfx("excited");
      }, 600);
      return;
    }

    try {
      const response = await fetch("/api/adventure/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character: char,
          messageHistory: [],
          userInput: "こんにちは！はじめまして、あそぼう！"
        })
      });

      if (!response.ok) {
        throw new Error("API error");
      }

      const data = await response.json();
      setMessages([
        {
          role: "character",
          text: data.message,
          characterPose: data.characterPose,
          choices: data.choices
        }
      ]);
      playDialogueSfx(data.characterPose);
    } catch (e) {
      // Fallback on HTTP error
      setMessages([localGreetings[char]]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    playDialogueSfx();
    const userMsg: ChatMessage = { role: "user", text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setUserInput("");
    setIsLoading(true);

    if (!isGeminiAvailable) {
      // Offline local narrative generator simulator (extremely cute and matches Bluey episodes!)
      setTimeout(() => {
        const responses: string[] = [
          "わぁ、それ最高！おもしろいアイデアだね！パパもさそって一緒にやっちゃおう！",
          "にひひ、おもしろそう！じゃあ、みんなでダンスモードになって踊りながら行こう！",
          "いいね！お父さんはちょっとお腹すいちゃったから、ごちそうを作るお医者さんごっこにしよう！",
          "ふふ、すてきね。それならお庭の秘密基地で、お茶会をはじめましょう！"
        ];
        const poses: Array<"happy" | "excited" | "playful" | "thinking" | "silly"> = ["excited", "happy", "playful", "thinking", "silly"];
        const randomPose = poses[Math.floor(Math.random() * poses.length)];
        const randomText = responses[Math.floor(Math.random() * responses.length)];
        
        setMessages((prev) => [
          ...prev,
          {
            role: "character",
            text: `【ローカルごっこモード】${randomText}`,
            characterPose: randomPose,
            choices: [
              "もっとおもしろいダンスを踊る！",
              "みんなをくすぐっちゃう！",
              "お腹がすいたからクッキーを食べる！"
            ]
          }
        ]);
        setIsLoading(false);
        playDialogueSfx(randomPose);
      }, 1000);
      return;
    }

    try {
      const response = await fetch("/api/adventure/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character: selectedChar,
          messageHistory: messages.map((m) => ({
            role: m.role,
            text: m.text
          })),
          userInput: textToSend
        })
      });

      if (!response.ok) throw new Error("Fetch failed");
      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "character",
          text: data.message,
          characterPose: data.characterPose,
          choices: data.choices
        }
      ]);
      playDialogueSfx(data.characterPose);
    } catch (e) {
      // Fallback
      setMessages((prev) => [
        ...prev,
        {
          role: "character",
          text: "おや、風船がおちてきちゃったみたい！もう一度お話ししてみてね！",
          characterPose: "thinking",
          choices: ["もう一回あそぶ！", "お部屋でおもちゃを探す！", "ダンスを踊る！"]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const charactersConfig = [
    { id: "bluey" as const, name: "ブルーイ", desc: "おてんばで元気！", color: "bg-blue-100 border-blue-400 text-blue-800" },
    { id: "bingo" as const, name: "ビンゴ", desc: "いもうとで優しい！", color: "bg-orange-100 border-orange-400 text-orange-800" },
    { id: "bandit" as const, name: "パパ (バンディット)", desc: "おもしろくてのんき！", color: "bg-indigo-100 border-indigo-400 text-indigo-800" },
    { id: "chilli" as const, name: "ママ (チリ)", desc: "優しくてしっかり者！", color: "bg-rose-100 border-rose-400 text-rose-800" }
  ];

  const currentPose = messages[messages.length - 1]?.characterPose || "happy";

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto p-1">
      
      {/* Dev API key Warning */}
      {devWarning && (
        <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-900 p-2 text-[10px] rounded-r-xl mb-2 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            <span>
              <strong>おうちの方へ:</strong> APIキーがまだ設定されていません。おもちゃごっこ（ローカル自動お話機能）で遊べます。
            </span>
          </div>
          <button 
            onClick={() => setDevWarning(false)}
            className="text-amber-700 font-bold hover:underline bg-white px-2 py-0.5 rounded-full border border-amber-300"
          >
            OK
          </button>
        </div>
      )}

      {/* Title */}
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold text-indigo-600 flex items-center justify-center gap-1.5">
          💬 キャラクターおしゃべりアドベンチャー 💬
        </h2>
        <p className="text-[10px] text-gray-500">
          ブルーイやビンゴ、パパ、ママとお話ししながら、オリジナルのごっこ遊びをすすめよう！
        </p>
      </div>

      {/* Select Character Row */}
      <div className="grid grid-cols-4 gap-1.5 mb-2.5">
        {charactersConfig.map((char) => (
          <button
            key={char.id}
            onClick={() => {
              if (!isLoading) setSelectedChar(char.id);
            }}
            disabled={isLoading}
            className={`px-1 py-1.5 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50 ${
              selectedChar === char.id
                ? `${char.color} scale-102 ring-2 ring-indigo-300 shadow-md`
                : "bg-white hover:bg-gray-50 border-gray-200 text-gray-600"
            }`}
            id={`btn_select_char_${char.id}`}
          >
            {/* Tiny cartoon portrait placeholder using SVG */}
            <div className="w-9 h-9 pointer-events-none">
              <CharacterSVG character={char.id} pose="happy" className="w-full h-full" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black leading-none">{char.name}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Main Dialogue Chat Window */}
      <div className="flex-1 bg-gradient-to-b from-indigo-50/50 to-purple-50/50 rounded-3xl border-4 border-indigo-200 p-3 overflow-y-auto min-h-[220px] max-h-[300px] flex flex-col gap-3 shadow-inner">
        
        {/* Animated Active Avatar representation */}
        <div className="flex items-center justify-center p-1 bg-white/70 backdrop-blur-xs rounded-2xl border border-indigo-100 shadow-sm max-w-[200px] mx-auto sticky top-0 z-10 gap-1.5">
          <div className="w-10 h-10">
            <CharacterSVG character={selectedChar} pose={currentPose} className="w-full h-full" />
          </div>
          <div className="text-left leading-none">
            <span className="text-[10px] font-extrabold text-indigo-900 block capitalize">
              {selectedChar}
            </span>
            <span className="text-[8px] font-bold text-indigo-500 block">
              ポーズ: {currentPose}
            </span>
          </div>
        </div>

        {/* Message bubbles list */}
        {messages.map((msg, index) => {
          const isChar = msg.role === "character";
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${isChar ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs font-bold leading-normal shadow-sm relative ${
                  isChar
                    ? "bg-white text-gray-800 border-2 border-indigo-100 rounded-tl-none"
                    : "bg-indigo-500 text-white rounded-tr-none"
                }`}
              >
                {/* Speech tail bubbles indicator */}
                <div 
                  className={`absolute top-0 w-2.5 h-2.5 ${
                    isChar 
                      ? "-left-1 bg-white border-l border-t border-indigo-100 rotate-[-45deg]" 
                      : "-right-1 bg-indigo-500 rotate-[45deg]"
                  }`} 
                />
                
                {msg.text}
              </div>
            </motion.div>
          );
        })}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-400 border border-gray-200 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs font-bold shadow-xs flex items-center gap-1.5 animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>おててを使ってかんがえ中...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Child Choices buttons */}
      <div className="mt-3 flex flex-col gap-1.5">
        <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-wider block text-center px-1">
          👇 タップしておはなしをつなげよう！ (こたえを選ぶ)
        </span>
        
        {messages.length > 0 && messages[messages.length - 1]?.choices && (
          <div className="flex flex-col gap-1.5 px-1">
            {messages[messages.length - 1].choices?.map((choiceText, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSendMessage(choiceText)}
                disabled={isLoading}
                className="w-full text-left p-2.5 bg-white hover:bg-indigo-50 active:bg-indigo-100 disabled:opacity-40 border-2 border-indigo-200 hover:border-indigo-400 rounded-2xl font-black text-xs text-indigo-950 shadow-xs flex items-center justify-between gap-2 cursor-pointer"
                id={`btn_choice_${i}`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-xs">🐾</span>
                  <span>{choiceText}</span>
                </div>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Advanced Custom Free text input for parents or older siblings */}
      <div className="mt-3.5 flex items-center gap-2 px-1">
        <input
          type="text"
          value={userInput}
          disabled={isLoading}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSendMessage(userInput);
          }}
          placeholder="自分で自由に入力してお話しすることもできるよ！"
          className="flex-1 px-3.5 py-2.5 bg-white text-xs font-bold rounded-2xl border-2 border-gray-200 focus:border-indigo-400 focus:outline-none shadow-inner disabled:bg-gray-100"
          id="custom_chat_input"
        />
        
        <button
          onClick={() => handleSendMessage(userInput)}
          disabled={isLoading || !userInput.trim()}
          className="p-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-300 text-white rounded-2xl shadow-md cursor-pointer transition disabled:cursor-not-allowed flex items-center justify-center"
          id="btn_submit_chat"
        >
          <Send className="w-4 h-4 fill-current" />
        </button>
      </div>

      {/* sound controls toggle */}
      <div className="mt-3 text-center">
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="text-[9px] font-bold text-gray-400 hover:underline inline-flex items-center gap-1"
          id="btn_toggle_sfx_chat"
        >
          {soundEnabled ? <Volume2 className="w-3 h-3 text-indigo-400" /> : <VolumeX className="w-3 h-3 text-gray-400" />}
          おしゃべりのおとをきりかえる
        </button>
      </div>
    </div>
  );
};
