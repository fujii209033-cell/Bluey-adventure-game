export type GameTab = "home" | "keepy-uppy" | "magic-xylophone" | "shadowlands" | "chat";

export type BlueyCharacter = "bluey" | "bingo" | "bandit" | "chilli";

export interface ChatMessage {
  role: "user" | "character";
  text: string;
  characterPose?: "happy" | "excited" | "playful" | "thinking" | "silly";
  choices?: string[];
}

export interface CharacterConfig {
  id: BlueyCharacter;
  nameJa: string;
  nameEn: string;
  roleJa: string;
  color: string; // main hex or tailwind class
  bgColor: string; // background tailwind class
  borderColor: string;
  accentColor: string;
  avatarUrl: string;
  description: string;
}

export interface XylophoneNote {
  note: string;
  frequency: number;
  color: string;
  label: string;
}
