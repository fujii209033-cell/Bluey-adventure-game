import React from "react";
import { motion } from "motion/react";
import { BlueyCharacter } from "../types";

interface CharacterSVGProps {
  character: BlueyCharacter;
  pose?: "happy" | "excited" | "playful" | "thinking" | "silly";
  className?: string;
  accessories?: {
    glasses?: boolean;
    tutu?: boolean;
    hat?: boolean; // crown or chef's hat
    mustache?: boolean;
  };
}

export const CharacterSVG: React.FC<CharacterSVGProps> = ({
  character,
  pose = "happy",
  className = "w-40 h-40",
  accessories = {},
}) => {
  const { glasses, tutu, hat, mustache } = accessories as NonNullable<CharacterSVGProps["accessories"]>;
  // Base colors
  const colors = {
    bluey: {
      body: "#3B82F6", // Blue
      bodyDark: "#1D4ED8", // Dark Blue
      bodyLight: "#93C5FD", // Light Blue
      muzzle: "#FDE047", // Yellowish cream
      nose: "#1E293B",
      eyebrow: "#F59E0B",
    },
    bingo: {
      body: "#F97316", // Orange
      bodyDark: "#C2410C", // Dark Orange
      bodyLight: "#FED7AA", // Cream peach
      muzzle: "#FEF08A", // Soft cream yellow
      nose: "#1E293B",
      eyebrow: "#EA580C",
    },
    bandit: {
      body: "#1E3A8A", // Deep Navy Blue
      bodyDark: "#172554", // Near black navy
      bodyLight: "#60A5FA", // Medium Blue
      muzzle: "#FEF08A", // Cream yellow
      nose: "#0F172A",
      eyebrow: "#78350F", // Dark brown
    },
    chilli: {
      body: "#EA580C", // Medium-dark orange/brown
      bodyDark: "#9A3412", // Reddish brown
      bodyLight: "#FDBA74", // Soft sandy cream
      muzzle: "#FEF08A", // Light cream
      nose: "#1E293B",
      eyebrow: "#9A3412",
    },
  };

  const c = colors[character] || colors.bluey;

  // Let's design the face and muzzle paths, ears, eyes, and expressions based on the selected pose!
  const getEarsAnimation = () => {
    switch (pose) {
      case "excited":
        return { rotate: [0, -5, 5, -5, 0], y: [0, -4, 0] };
      case "playful":
        return { rotate: [-2, 4, -2] };
      case "silly":
        return { rotate: [-10, 10, -10] };
      case "thinking":
        return { rotate: -5, y: 2 };
      default:
        return { rotate: 0, y: 0 };
    };
  };

  const getMouthPath = () => {
    switch (pose) {
      case "excited":
        // Wide open happy mouth showing pink tongue
        return (
          <g>
            <path d="M 40 68 Q 50 85 60 68 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
            <path d="M 45 76 Q 50 81 55 76" fill="#F472B6" />
          </g>
        );
      case "playful":
        // Sideways happy mouth with cute tongue sticking out
        return (
          <g>
            <path d="M 38 66 Q 48 76 58 66" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            {/* Cute pink tongue sticking out */}
            <motion.path 
              d="M 50 68 Q 54 80 58 74 Q 60 68 56 68 Z" 
              fill="#F472B6" 
              stroke="#1E293B" 
              strokeWidth="2" 
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          </g>
        );
      case "silly":
        // Goofy wiggly line
        return (
          <path d="M 38 66 Q 43 72 48 66 Q 53 60 58 66" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        );
      case "thinking":
        // Small thin horizontal line or slightly tilted line
        return (
          <path d="M 42 67 Q 50 65 58 69" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        );
      default:
        // Sweet curve/smile
        return (
          <path d="M 38 66 Q 50 78 62 66" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        );
    }
  };

  const getEyes = () => {
    switch (pose) {
      case "excited":
        // Cute shiny sparkling star-like or circular eyes
        return (
          <g>
            {/* Left Eye */}
            <ellipse cx="32" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="32" cy="48" r="4" fill="#1E293B" />
            <circle cx="34" cy="45" r="1.5" fill="#FFFFFF" />
            {/* Right Eye */}
            <ellipse cx="68" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="68" cy="48" r="4" fill="#1E293B" />
            <circle cx="70" cy="45" r="1.5" fill="#FFFFFF" />
          </g>
        );
      case "playful":
        // Playful wink: Left eye open, right eye squeezed shut in a smile shape ^_^
        return (
          <g>
            {/* Left Eye open */}
            <ellipse cx="32" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="34" cy="48" r="4.5" fill="#1E293B" />
            <circle cx="36" cy="45" r="1.5" fill="#FFFFFF" />
            {/* Right Eye squeezed closed */}
            <path d="M 60 49 Q 68 41 76 49" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case "silly":
        // Funny goofy crossed eyes!
        return (
          <g>
            <ellipse cx="32" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="35" cy="48" r="3.5" fill="#1E293B" /> {/* looking inward */}
            <ellipse cx="68" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="65" cy="48" r="3.5" fill="#1E293B" /> {/* looking inward */}
          </g>
        );
      case "thinking":
        // Looking up and left
        return (
          <g>
            <ellipse cx="32" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="31" cy="43" r="4" fill="#1E293B" />
            <circle cx="32" cy="41" r="1.5" fill="#FFFFFF" />
            <ellipse cx="68" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="67" cy="43" r="4" fill="#1E293B" />
            <circle cx="68" cy="41" r="1.5" fill="#FFFFFF" />
          </g>
        );
      default:
        // Happy open eyes
        return (
          <g>
            {/* Left Eye */}
            <ellipse cx="32" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="32" cy="48" r="4.5" fill="#1E293B" />
            <circle cx="34" cy="45" r="1.5" fill="#FFFFFF" />
            {/* Right Eye */}
            <ellipse cx="68" cy="48" rx="8" ry="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="68" cy="48" r="4.5" fill="#1E293B" />
            <circle cx="70" cy="45" r="1.5" fill="#FFFFFF" />
          </g>
        );
    }
  };

  const getEyebrows = () => {
    switch (pose) {
      case "excited":
        return (
          <g>
            <motion.path d="M 24 34 Q 32 26 40 33" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" animate={{ y: [-2, 1, -2] }} transition={{ repeat: Infinity, duration: 1 }} />
            <motion.path d="M 60 33 Q 68 26 76 34" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" animate={{ y: [-2, 1, -2] }} transition={{ repeat: Infinity, duration: 1 }} />
          </g>
        );
      case "playful":
        return (
          <g>
            <path d="M 22 34 Q 30 28 38 31" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 62 31 Q 70 28 78 34" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case "silly":
        return (
          <g>
            {/* Slanted uneven brows */}
            <path d="M 24 31 Q 32 36 38 34" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 62 34 Q 68 26 76 29" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case "thinking":
        return (
          <g>
            {/* Concerned, tilted brows */}
            <path d="M 25 36 Q 33 33 39 36" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 61 34 Q 67 31 75 32" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g>
            <path d="M 24 33 Q 32 27 40 32" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 60 32 Q 68 27 76 33" fill="none" stroke={c.eyebrow} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <svg
        viewBox="0 0 100 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md select-none"
      >
        {/* === BACK EAR / EARS === */}
        <g>
          {/* Left Ear */}
          <motion.path
            d="M 12 40 L 4 10 Q 15 5 28 26 Z"
            fill={c.body}
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
            animate={getEarsAnimation()}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
          />
          <motion.path
            d="M 10 32 L 6 13 Q 12 10 20 24 Z"
            fill={c.bodyLight}
            animate={getEarsAnimation()}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
          />

          {/* Right Ear */}
          <motion.path
            d="M 88 40 L 96 10 Q 85 5 72 26 Z"
            fill={c.body}
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
            animate={getEarsAnimation()}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
          />
          <motion.path
            d="M 90 32 L 94 13 Q 88 10 80 24 Z"
            fill={c.bodyLight}
            animate={getEarsAnimation()}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
          />
        </g>

        {/* === BODY/HEAD BASE === */}
        {/* Bluey has a very rectangular head, rounded at corners! */}
        <rect
          x="14"
          y="24"
          width="72"
          height="64"
          rx="18"
          fill={c.body}
          stroke="#1E293B"
          strokeWidth="2.5"
        />

        {/* === FACE PATTERNS (The "Mask" patches around the eyes) === */}
        <g>
          {/* Left eye patch (Bluey has a light/dark patch) */}
          <path
            d="M 15 42 Q 15 25 35 25 Q 48 35 45 58 Q 30 58 15 42 Z"
            fill={character === "bluey" ? c.bodyDark : c.bodyLight}
            opacity="0.85"
          />
          {/* Right eye patch */}
          <path
            d="M 85 42 Q 85 25 65 25 Q 52 35 55 58 Q 70 58 85 42 Z"
            fill={character === "bluey" ? c.bodyLight : c.bodyLight}
            opacity="0.85"
          />
        </g>

        {/* === EYEBROWS === */}
        {getEyebrows()}

        {/* === EYES === */}
        {getEyes()}

        {/* === MUZZLE / SNOUT === */}
        <path
          d="M 30 54 Q 50 48 70 54 Q 78 68 70 82 Q 50 86 30 82 Q 22 68 30 54 Z"
          fill={c.muzzle}
          stroke="#1E293B"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* === MOUTH === */}
        {getMouthPath()}

        {/* === NOSE === */}
        {/* Rounded triangular black puppy nose */}
        <path
          d="M 44 56 Q 50 51 56 56 Q 58 64 50 64 Q 42 64 44 56 Z"
          fill={c.nose}
          stroke="#1E293B"
          strokeWidth="1"
        />
        {/* Nose shine */}
        <circle cx="48" cy="55.5" r="1.5" fill="#FFFFFF" opacity="0.8" />

        {/* === CHEEKS === */}
        {/* Cute pink rosy cheeks when happy or excited */}
        {(pose === "happy" || pose === "excited" || pose === "playful") && (
          <g opacity="0.4">
            <circle cx="26" cy="68" r="4" fill="#F43F5E" />
            <circle cx="74" cy="68" r="4" fill="#F43F5E" />
          </g>
        )}

        {/* === STYLISH DECORATIVE DOG LEASH/COLLAR AT THE BOTTOM === */}
        <path
          d="M 22 86 Q 50 94 78 86 C 75 96 25 96 22 86 Z"
          fill={character === "bluey" || character === "bandit" ? "#EF4444" : "#10B981"}
          stroke="#1E293B"
          strokeWidth="2"
        />
        
        {/* === ACCESSORIES (FOR THE MAGIC XYLOPHONE GAME) === */}
        {/* 1. Silly Glasses */}
        {glasses && (
          <g>
            {/* Left Glass */}
            <circle cx="32" cy="48" r="13" fill="none" stroke="#F43F5E" strokeWidth="4.5" />
            <circle cx="32" cy="48" r="13" fill="rgba(244, 63, 94, 0.15)" />
            {/* Right Glass */}
            <circle cx="68" cy="48" r="13" fill="none" stroke="#F43F5E" strokeWidth="4.5" />
            <circle cx="68" cy="48" r="13" fill="rgba(244, 63, 94, 0.15)" />
            {/* Bridge */}
            <path d="M 45 48 L 55 48" stroke="#F43F5E" strokeWidth="4.5" />
            {/* Swirly frame designs */}
            <path d="M 19 48 Q 15 42 22 41" stroke="#F43F5E" strokeWidth="3" fill="none" />
            <path d="M 81 48 Q 85 42 78 41" stroke="#F43F5E" strokeWidth="3" fill="none" />
          </g>
        )}

        {/* 2. Silly Mustache */}
        {mustache && (
          <g>
            {/* Big French curl mustache below the nose */}
            <path 
              d="M 50 63 C 40 60 30 68 24 64 C 28 72 42 69 50 66 C 58 69 72 72 76 64 C 70 68 60 60 50 63 Z" 
              fill="#1E293B" 
              stroke="#0F172A" 
              strokeWidth="2" 
            />
          </g>
        )}

        {/* 3. Hat (Crown / Chef Hat) */}
        {hat && (
          <g>
            {/* Let's draw a beautiful royal crown! */}
            <path
              d="M 28 26 L 22 5 L 38 12 L 50 2 L 62 12 L 78 5 L 72 26 Z"
              fill="#FBBF24"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Jewels on the crown peaks */}
            <circle cx="22" cy="5" r="2" fill="#EF4444" />
            <circle cx="38" cy="12" r="2" fill="#3B82F6" />
            <circle cx="50" cy="2" r="2.5" fill="#10B981" />
            <circle cx="62" cy="12" r="2" fill="#3B82F6" />
            <circle cx="78" cy="5" r="2" fill="#EF4444" />
            {/* Crown headband details */}
            <rect x="32" y="21" width="36" height="3" rx="1.5" fill="#EF4444" />
          </g>
        )}
      </svg>

      {/* 4. Silly Tutu (Draw tutu sticking out below the face/body) */}
      {tutu && (
        <motion.div 
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-pink-400 text-white rounded-full px-5 py-1.5 font-bold text-xs shadow-md border-2 border-pink-500 whitespace-nowrap"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ zIndex: 10 }}
        >
          🌸 ふりふりチュチュ 🌸
        </motion.div>
      )}
    </div>
  );
};
