
// Base64 Character Set (64 chars + 1 padding char '=')
// A-Z (26) + a-z (26) + 0-9 (10) + + (1) + / (1) + = (1) = 65 characters total.
export const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

// Default Emojis Map (Mixed)
export const EMOJIS_MAP = [
  "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", 
  "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🐤", "🦆", 
  "🦅", "🦉", "🦇", "🐺", "🐗", "🦄",
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", 
  "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", 
  "😋", "😛", "😝", "😜", "🤪", "🤨",
  "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🍈", "🍒",
  "🌈", "⭐", "🎁"
];

// Numbers Map
export const NUMBERS_MAP = Array.from({ length: 65 }, (_, i) => String(10 + i)); // "10" to "74"

// Mix Alphabets Map
export const MIX_ALPHABETS_MAP = [
  "A", "b", "C", "d", "E", "f", "G", "h", "I", "j", "K", "l", "M", 
  "n", "O", "p", "Q", "r", "S", "t", "U", "v", "W", "x", "Y", "z", 
  "a", "B", "c", "D", "e", "F", "g", "H", "i", "J", "k", "L", "m", 
  "N", "o", "P", "q", "R", "s", "T", "u", "V", "w", "X", "y", "Z", 
  "AA", "BB", "CC", "DD", "EE", "FF", "GG", "HH", "II", "JJ", "KK", "LL", "MM"
];

// Words Map
export const WORDS_MAP = [
  "apple", "river", "cloud", "stone", "tiger", "eagle", "blade", "flame", "ocean", "storm",
  "light", "shadow", "ghost", "spark", "steel", "force", "pulse", "dream", "night", "frost",
  "blood", "crown", "heart", "thorn", "raven", "snake", "creek", "mount", "swamp", "beast",
  "magic", "sword", "shield", "arrow", "spear", "charm", "cloak", "jewel", "realm", "quest",
  "brave", "swift", "fierce", "wild", "proud", "noble", "grand", "royal", "quiet", "silent",
  "dark", "deep", "cold", "warm", "quick", "slow", "hard", "soft", "sharp", "dull",
  "rough", "smooth", "heavy", "lightly", "clear"
];

export const PRESETS = [
  { id: 'emojis', name: '1. Emojis (Default)', map: EMOJIS_MAP },
  { id: 'numbers', name: '2. Numbers', map: NUMBERS_MAP },
  { id: 'mix_alphabets', name: '3. Mix Alphabets', map: MIX_ALPHABETS_MAP },
  { id: 'words', name: '4. Words', map: WORDS_MAP },
];

export const DEFAULT_MAP = EMOJIS_MAP;

// Helper to shuffle an array (Fisher-Yates)
export const shuffleMap = (array: string[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Validate a custom map
export const validateMap = (mapStr: string): { valid: boolean; error?: string; map?: string[] } => {
  const mapArray = Array.from(mapStr);
  
  if (mapArray.length !== 65) {
    return { valid: false, error: `Key must be exactly 65 emojis. Currently: ${mapArray.length}` };
  }
  
  const unique = new Set(mapArray);
  if (unique.size !== 65) {
    return { valid: false, error: 'Key must contain unique emojis. Duplicates found.' };
  }
  
  return { valid: true, map: mapArray };
};

export const generateCustomMap = (): string[] => {
  const allElements = Array.from(new Set([...EMOJIS_MAP, ...NUMBERS_MAP, ...MIX_ALPHABETS_MAP, ...WORDS_MAP]));
  return shuffleMap(allElements).slice(0, 65);
};
