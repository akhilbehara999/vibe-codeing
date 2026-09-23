import CryptoJS from 'crypto-js';
import { BASE64_CHARS, DEFAULT_MAP } from './constants';

export type CipherAlgorithm = 
  | 'AES' 
  | 'Blowfish' 
  | 'TripleDES' 
  | 'DES' 
  | 'Rabbit' 
  | 'RC4' 
  | 'RC4Drop' 
  | 'RabbitLegacy';

export interface CipherAlgorithmInfo {
  id: CipherAlgorithm;
  name: string;
  description: string;
  category: 'Block' | 'Stream';
  keySize: string;
}

export const CIPHER_ALGORITHMS: CipherAlgorithmInfo[] = [
  { id: 'AES', name: 'AES-256', description: 'Advanced Encryption Standard', category: 'Block', keySize: '256-bit' },
  { id: 'Blowfish', name: 'Blowfish', description: 'Schneier symmetric block cipher', category: 'Block', keySize: 'Up to 448-bit' },
  { id: 'TripleDES', name: 'Triple DES (3DES)', description: 'Triple Data Encryption Standard', category: 'Block', keySize: '168-bit' },
  { id: 'DES', name: 'DES', description: 'Classic Data Encryption Standard', category: 'Block', keySize: '56-bit' },
  { id: 'Rabbit', name: 'Rabbit', description: 'High-speed eSTREAM stream cipher', category: 'Stream', keySize: '128-bit' },
  { id: 'RC4', name: 'RC4', description: 'Rivest Cipher 4 stream cipher', category: 'Stream', keySize: 'Variable' },
  { id: 'RC4Drop', name: 'RC4Drop', description: 'RC4 with initial keystream drop', category: 'Stream', keySize: 'Variable' },
  { id: 'RabbitLegacy', name: 'Rabbit Legacy', description: 'Original Rabbit specification', category: 'Stream', keySize: '128-bit' },
];

/**
 * Returns the corresponding CryptoJS cipher object
 */
const getCipherEngine = (algorithm: CipherAlgorithm = 'AES') => {
  const engine = (CryptoJS as any)[algorithm];
  if (!engine) {
    console.warn(`Cipher ${algorithm} not found, falling back to AES`);
    return CryptoJS.AES;
  }
  return engine;
};

/**
 * Encrypts a string using a selected cipher algorithm and converts ciphertext Base64 to emojis.
 */
export const encryptToEmojis = (
  text: string, 
  secret: string, 
  customMap: string[] = DEFAULT_MAP,
  algorithm: CipherAlgorithm = 'AES'
): string => {
  if (!text) throw new Error("Message text cannot be empty.");
  if (!secret) throw new Error("Password cannot be empty.");
  if (customMap.length !== 65) throw new Error("Invalid Encryption Key configuration.");

  try {
    const cipherEngine = getCipherEngine(algorithm);
    
    // 1. Encrypt with chosen algorithm
    const encrypted = cipherEngine.encrypt(text, secret).toString();

    // 2. Map Base64 characters to emoji tokens using provided map
    let tokens = [];
    for (let i = 0; i < encrypted.length; i++) {
      const char = encrypted[i];
      const index = BASE64_CHARS.indexOf(char);
      if (index !== -1 && customMap[index]) {
        tokens.push(customMap[index]);
      } else {
        throw new Error(`Encryption produced an unexpected character: '${char}'`);
      }
    }

    return tokens.join(' ');
  } catch (error: any) {
    console.error("Encryption error:", error);
    throw new Error(error.message || "Encryption failed due to an unexpected error.");
  }
};

/**
 * Decrypts an emoji string back to original text using selected algorithm and secret.
 */
export const decryptFromEmojis = (
  emojiString: string, 
  secret: string, 
  customMap: string[] = DEFAULT_MAP,
  algorithm: CipherAlgorithm = 'AES'
): string => {
  if (!emojiString) throw new Error("Cipher text cannot be empty.");
  if (!secret) throw new Error("Password cannot be empty.");
  if (customMap.length !== 65) throw new Error("Invalid Decryption Key configuration.");

  // 1. Clean and Validate Input
  const trimmed = emojiString.trim();
  if (trimmed.length === 0) {
    throw new Error("Input text is empty or contains only whitespace.");
  }

  let emojiArray: string[] = [];
  if (trimmed.includes(' ') || trimmed.includes('\n')) {
    emojiArray = trimmed.split(/\s+/);
  } else {
    emojiArray = Array.from(trimmed);
  }
  
  const invalidEmojis = emojiArray.filter(char => !customMap.includes(char));
  if (invalidEmojis.length > 0) {
    const uniqueBadChars = Array.from(new Set(invalidEmojis)).slice(0, 5).join(' ');
    throw new Error(
      `Input contains characters not found in selected Key (${uniqueBadChars}...). ` +
      `Ensure you are using the EXACT same Key Schema used for encryption.`
    );
  }

  try {
    // 2. Map Emojis back to Base64 characters
    let base64String = '';
    for (const emoji of emojiArray) {
      const index = customMap.indexOf(emoji);
      if (index !== -1) {
        base64String += BASE64_CHARS[index];
      }
    }

    // 3. Decrypt with chosen algorithm
    const cipherEngine = getCipherEngine(algorithm);
    const bytes = cipherEngine.decrypt(base64String, secret);
    
    // Convert to UTF-8
    let originalText = '';
    try {
      originalText = bytes.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      throw new Error("Decryption failed. Incorrect Password, Algorithm, or Key Schema.");
    }

    if (!originalText) {
      throw new Error("Decryption failed. Incorrect Password, Algorithm, or Key Schema.");
    }

    return originalText;

  } catch (error: any) {
    if (error.message.includes("Input contains") || 
        error.message.includes("Input text is empty") ||
        error.message.includes("Decryption failed")) {
      throw error;
    }

    console.error("Decryption error details:", error);
    throw new Error("Decryption failed. Verify your password, algorithm, and key schema.");
  }
};
