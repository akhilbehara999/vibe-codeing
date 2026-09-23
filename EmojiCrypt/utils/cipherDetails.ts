import { CipherAlgorithm } from './cipher';

export interface CipherDetail {
  id: CipherAlgorithm;
  name: string;
  fullName: string;
  category: 'Block Cipher' | 'Stream Cipher';
  keySize: string;
  blockSize?: string;
  rounds?: string;
  designer: string;
  year: string;
  securityRating: 'Military Grade' | 'High Security' | 'Legacy Standard' | 'Historical / Academic';
  summary: string;
  whyUseful: string[];
  howItWorks: string[];
  securityNote: string;
}

export const CIPHER_DETAILS: CipherDetail[] = [
  {
    id: 'AES',
    name: 'AES-256',
    fullName: 'Advanced Encryption Standard (Rijndael)',
    category: 'Block Cipher',
    keySize: '256 bits (32 bytes)',
    blockSize: '128 bits (16 bytes)',
    rounds: '14 rounds',
    designer: 'Vincent Rijmen & Joan Daemen',
    year: '2001 (NIST FIPS 197)',
    securityRating: 'Military Grade',
    summary: 'The worldwide gold standard for cryptographic confidentiality, trusted by governments, financial institutions, and defense networks.',
    whyUseful: [
      'Universal Industry Standard: Approved by the US NSA for Top Secret classified information and utilized by banking, TLS 1.3, and disk encryption systems.',
      'Quantum-Resistant Key Length: A 256-bit key space provides 2^256 combinations (~1.15 × 10^77). Even with supercomputers checking billions of keys every nanosecond, it would take trillions of years to brute-force.',
      'Hardware-Accelerated & Extensively Vetted: Over 25 years of intensive global cryptanalysis with no practical algebraic, differential, or linear attacks known.'
    ],
    howItWorks: [
      'State Matrix: Arranges each 128-bit block into a 4x4 matrix of bytes called the state.',
      'SubBytes: Performs non-linear byte substitution using the Rijndael S-box (based on inversion in Galois Field GF(2^8)) to eliminate linear algebraic patterns.',
      'ShiftRows: Cyclically rotates the rows of the state matrix by distinct offsets (row 0 by 0, row 1 by 1, row 2 by 2, row 3 by 3) to diffuse bytes across columns.',
      'MixColumns: Multiplies each column by a fixed matrix over GF(2^8) so that every output byte depends on all four input bytes of that column.',
      'AddRoundKey: Bitwise XORs each byte of the state with a distinct subkey derived from your passphrase through the Rijndael key expansion schedule.'
    ],
    securityNote: 'Currently recommended as the primary default cipher for all mission-critical data protection.'
  },
  {
    id: 'Blowfish',
    name: 'Blowfish',
    fullName: 'Blowfish Symmetric Block Cipher',
    category: 'Block Cipher',
    keySize: '32 to 448 bits (Variable)',
    blockSize: '64 bits (8 bytes)',
    rounds: '16-round Feistel Network',
    designer: 'Bruce Schneier',
    year: '1993',
    securityRating: 'High Security',
    summary: 'A fast, royalty-free, unpatented block cipher renowned for its massive variable key length and battle-tested longevity.',
    whyUseful: [
      'Huge 448-bit Key Size: Allows flexible passphrase lengths up to 448 bits, offering immunity against brute-force key enumeration attacks.',
      'Exceptional 32-Bit Processor Performance: Highly optimized for software execution, running significantly faster than DES and IDEA on standard microprocessors.',
      'Key-Dependent S-Boxes: Computes internal substitution boxes directly from the passphrase during key initialization, which drastically increases the cost of dictionary and precomputation attacks.'
    ],
    howItWorks: [
      'Feistel Architecture: Splits the 64-bit plaintext block into two 32-bit halves (Left and Right).',
      'P-Array Subkeys: Utilizes an 18-entry P-array and four 256-entry S-boxes populated with digits of pi and scrambled with your secret key.',
      'Round Function F: In each of the 16 rounds, half L is XORed with subkey P[i], passed through four S-boxes with 32-bit addition and XOR operations, and XORed with half R.',
      'Halves Swap: Left and right halves are exchanged after each round. At round 16, a final XOR with P[17] and P[18] seals the ciphertext.'
    ],
    securityNote: 'Safe and robust for general communications. Note that its 64-bit block size means large gigabyte streams should prefer AES to prevent birthday collision attacks.'
  },
  {
    id: 'TripleDES',
    name: 'Triple DES (3DES)',
    fullName: 'Triple Data Encryption Algorithm (TDEA)',
    category: 'Block Cipher',
    keySize: '168 bits (three independent 56-bit keys)',
    blockSize: '64 bits (8 bytes)',
    rounds: '48 rounds (3 × 16-round Feistel)',
    designer: 'IBM / Standards Community (ANSI X9.52)',
    year: '1998 (FIPS 46-3)',
    securityRating: 'Legacy Standard',
    summary: 'The battle-hardened upgrade to classic DES that powered global ATM networks, electronic banking, and EMV chip cards for decades.',
    whyUseful: [
      'Overcomes 56-Bit DES Brute-Force: Triples the key length to 168 bits, successfully neutralizing the brute-force vulnerabilities that made single DES obsolete.',
      'Seamless Backwards Compatibility: Can simulate standard DES when keys K1 = K2 = K3, enabling smooth integration with legacy electronic payment systems.',
      'Extensively Standardized: Formalized in ANSI X9.52, ISO 8732, and NIST FIPS 46-3 for financial data security.'
    ],
    howItWorks: [
      'Encrypt-Decrypt-Encrypt (EDE) Pipeline: Processes each 64-bit block through three sequential stages using distinct keys (K1, K2, K3).',
      'Stage 1 (Encryption): Encrypts the plaintext with Key 1 using 16-round DES.',
      'Stage 2 (Decryption): Decrypts the intermediate result with Key 2 using inverse DES key scheduling, introducing an extra layer of non-linear scrambling.',
      'Stage 3 (Encryption): Encrypts the second intermediate result with Key 3 to produce the final ciphertext block.',
      'Effective Security: Provides 112 bits of effective security margin against Meet-in-the-Middle cryptanalytic attacks.'
    ],
    securityNote: 'While cryptographically stronger than single DES, 3DES is computationally slower than AES and is being phased out in modern standards.'
  },
  {
    id: 'DES',
    name: 'DES',
    fullName: 'Data Encryption Standard',
    category: 'Block Cipher',
    keySize: '56 bits (plus 8 parity bits = 64-bit key)',
    blockSize: '64 bits (8 bytes)',
    rounds: '16-round Feistel Network',
    designer: 'IBM & National Bureau of Standards (NBS)',
    year: '1977 (FIPS 46)',
    securityRating: 'Historical / Academic',
    summary: 'The historic foundation of modern cryptographic science and the first commercially adopted national encryption standard.',
    whyUseful: [
      'Historical & Academic Milestone: Pioneered modern block cipher architecture, defining concepts like S-boxes, P-boxes, and avalanche criteria.',
      'Educational Value: Ideal for understanding how symmetric encryption evolved from mechanical rotor ciphers to algorithmic digital computation.',
      'Reference Testing: Useful for verifying legacy cryptographic implementations and understanding cryptanalytic techniques like linear and differential cryptanalysis.'
    ],
    howItWorks: [
      'Initial Permutation (IP): Reorders the 64 bits of the plaintext block into a standard bitwise arrangement.',
      '16 Feistel Rounds: Splits the block into 32-bit Left and Right halves. In each round, the right half is expanded from 32 to 48 bits, XORed with a 48-bit round subkey, fed into eight 6-bit to 4-bit S-boxes, permuted via a P-box, and XORed with the left half.',
      'Halves Swap: Swaps L and R before proceeding to the next round.',
      'Inverse Permutation (IP^-1): Applies the exact reverse of the initial permutation to produce the final 64-bit ciphertext.'
    ],
    securityNote: 'Historical Cipher: Due to advances in computing power, a 56-bit key can be brute-forced in hours with specialized hardware. Retained for educational and historical study.'
  },
  {
    id: 'Rabbit',
    name: 'Rabbit',
    fullName: 'Rabbit High-Speed Stream Cipher',
    category: 'Stream Cipher',
    keySize: '128 bits + 64-bit IV',
    rounds: 'Continuous Iteration (513-bit state)',
    designer: 'Martin Boesgaard, Mette Vesterager, Thomas Pedersen',
    year: '2003 (RFC 4503 / eSTREAM)',
    securityRating: 'High Security',
    summary: 'An ultra-fast European eSTREAM portfolio stream cipher engineered for blazing performance in software environments.',
    whyUseful: [
      'Blazing Software Throughput: Designed to outperform AES on software processors without requiring dedicated hardware cryptography instructions.',
      'eSTREAM Portfolio Winner: Rigorously vetted and selected into the European eSTREAM project final portfolio for software profile stream ciphers.',
      'Enormous Period & Non-Linearity: Guaranteed minimum keystream period of 2^215 - 1 with strong algebraic diffusion protecting against state reconstruction.'
    ],
    howItWorks: [
      'Internal 513-Bit State: Maintains eight 32-bit state registers, eight 32-bit counter variables, and a 1-bit counter carry flag.',
      'Counter Updating: In each step, the counters are incremented by predefined irrational constants derived from the golden ratio to prevent periodic recurrence.',
      'G-Function Transformation: Computes non-linear g-functions via g(u, v) = ((u + v)^2 XOR ((u + v)^2 >> 32)) mod 2^32, creating high bit-mixing.',
      'Keystream Extraction: Combines state variables in pairs to extract 128 bits of pseudorandom keystream per cycle, which is bitwise XORed with the message.'
    ],
    securityNote: 'Outstanding speed for real-time messaging, audio/video streaming, and low-power IoT microcontrollers.'
  },
  {
    id: 'RC4',
    name: 'RC4 (ARC4)',
    fullName: 'Rivest Cipher 4 (Alleged RC4)',
    category: 'Stream Cipher',
    keySize: 'Variable (40 to 2048 bits)',
    rounds: 'Byte-by-Byte Stream Generator',
    designer: 'Ron Rivest (RSA Data Security)',
    year: '1987',
    securityRating: 'Legacy Standard',
    summary: 'The most famous and widely deployed stream cipher in internet history, celebrated for its stunning algorithmic simplicity.',
    whyUseful: [
      'Legendary Elegance & Simplicity: The entire cipher algorithm can be written in fewer than 10 lines of code, making it exceptionally lightweight in memory.',
      'Minimal Computational Overhead: Operates strictly at the byte level with simple additions, swaps, and XORs—ideal for memory-constrained environments.',
      'Historic Internet Protocol Backbone: Provided encryption for original SSL/TLS, WEP/WPA Wi-Fi, Microsoft Windows RDP, and BitTorrent protocol headers.'
    ],
    howItWorks: [
      'Key Scheduling Algorithm (KSA): Initializes an array S of 256 bytes with values 0 through 255, then iteratively swaps elements based on your passphrase bytes to generate a pseudo-random permutation.',
      'Pseudo-Random Generation Algorithm (PRGA): For each message byte, increments index pointer i, adds S[i] to index pointer j, swaps S[i] and S[j], and looks up byte K = S[(S[i] + S[j]) mod 256].',
      'XOR Encryption: The output byte K is bitwise XORed with the plaintext byte to produce the ciphertext.'
    ],
    securityNote: 'Historical & Lightweight: Known statistical biases in the earliest keystream bytes led to practical attacks on WEP. For higher security stream encryption, use RC4Drop or Rabbit.'
  },
  {
    id: 'RC4Drop',
    name: 'RC4Drop (RC4-Drop[n])',
    fullName: 'RC4 with Initial Keystream Discard',
    category: 'Stream Cipher',
    keySize: 'Variable (40 to 2048 bits)',
    rounds: 'Byte-by-Byte with 768-Byte Skip',
    designer: 'Fluhrer, Mantin, Shamir / Cryptographic Community',
    year: '2001',
    securityRating: 'High Security',
    summary: 'A hardened version of RC4 that discards initial keystream bytes to eliminate early statistical correlation vulnerabilities.',
    whyUseful: [
      'Neutralizes Fluhrer-Mantin-Shamir (FMS) Attacks: Discards the first 768+ bytes of keystream where statistical correlation with the key was discovered.',
      'Maintains RC4 Software Speed: Retains all the ultra-fast byte-level performance of RC4 while closing the primary mathematical weakness.',
      'Recommended Hardening in Standards: Recommended by RFC 4345 for SSH and secure protocol implementations where stream ciphers are utilized.'
    ],
    howItWorks: [
      'Standard Key Scheduling: Initializes and scrambles the 256-byte S-box using the standard RC4 Key Scheduling Algorithm.',
      'Keystream Drop Phase: Runs the PRGA generator for 768 cycles (or up to 3072 cycles in high-security profiles) and silently discards all generated bytes.',
      'State Thoroughly Mixed: By the time 768 bytes have been discarded, the internal state permutation is completely diffused, leaving zero detectable traces of the master key.',
      'Normal Stream Encryption: All subsequent bytes are XORed with the plaintext message exactly like standard stream encryption.'
    ],
    securityNote: 'Provides a robust defense against early-stream analysis while preserving the lightning speed of byte-oriented stream generation.'
  },
  {
    id: 'RabbitLegacy',
    name: 'Rabbit Legacy',
    fullName: 'Rabbit Original Specification (2003)',
    category: 'Stream Cipher',
    keySize: '128 bits',
    rounds: 'Continuous Iteration (Original Specification)',
    designer: 'Martin Boesgaard et al. (Cryptico)',
    year: '2003 (Pre-RFC Harmonization)',
    securityRating: 'High Security',
    summary: 'The initial 2003 specification of the Rabbit stream cipher, preserved for cryptographic research, auditing, and test vector reproduction.',
    whyUseful: [
      'Cryptographic Research & Auditing: Enables verification against original 2003 test vectors and academic papers prior to RFC 4503 harmonization.',
      'Comparative Cryptanalysis: Allows security researchers to study how subtle adjustments to counter setup and IV injection impact internal state dynamics.',
      'Same Robust Core Engine: Uses the same fundamental non-linear g-function and 513-bit state machine as modern Rabbit.'
    ],
    howItWorks: [
      'Original Setup Routine: Uses Cryptico’s initial 2003 key expansion and counter derivation formulas.',
      'Counter Iteration: Advances 8 state registers and 8 counters using golden ratio constants.',
      'G-Function Evaluation: Iterates non-linear square-and-XOR operations mod 2^32 across register pairs.',
      'Stream Output: Yields 128 bits of high-speed pseudorandom keystream per step.'
    ],
    securityNote: 'Preserved in EmojiCrypt for cipher completeness, historical comparison, and cryptographic enthusiasts.'
  }
];
