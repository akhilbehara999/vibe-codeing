export interface ScannedQR {
  id: string;
  type: 'url' | 'text' | 'email' | 'wifi' | 'contact' | 'vcard' | 'geo' | 'other' | 'split_bill';
  content: string;
  parsedData?: any;
  timestamp: number;
  qrImage?: string;

  // NEW FIELDS FOR COLLECTIONS
  collection: string;              // Auto-assigned collection ID
  userNotes?: string;              // User-added notes
  isFavorite: boolean;             // Star/pin flag
  lastAccessed?: number;           // Last time user opened this
  accessCount: number;             // Usage tracking

  metadata?: {
    userRating?: number;           // 1-5 stars for restaurants
    paymentNickname?: string;      // for payments
    subject?: string;              // for study
    splitBillChecklist?: boolean[]; // Checklist for split bills
  };
}

export interface CreatedQR {
  id: string;
  type: 'text' | 'url' | 'email' | 'wifi' | 'contact' | 'vcard';
  content: string;
  inputData: any;
  customization: {
    size: 'small' | 'medium' | 'large';
    errorCorrection: 'L' | 'M' | 'Q' | 'H';
    foregroundColor: string;
    backgroundColor: string;
    logo?: string;
    includeMargin?: boolean;
  };
  qrImage: string;
  timestamp: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  downloads: {
    defaultFormat: 'png' | 'pdf';
    defaultSize: 'small' | 'medium' | 'large';
  };
  history: {
    autoSave: boolean;
    maxItems: number;
    autoDeleteDays: number | null;
  };
  version: string;
}

export interface CustomLink {
  label: string;
  url: string;
  icon?: string; // Base64
}

export interface TapCard {
  id: string;
  fullName: string;
  profilePhoto?: string;      // Base64 image
  tagline?: string;
  phone?: string;
  email?: string;
  whatsappNumber?: string;
  instagram?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  bio?: string;
  company?: string;
  customLinks?: CustomLink[];
  createdAt: number;
  updatedAt: number;
  scans: number;
}

export interface SplitBill {
  id: string;
  totalAmount: number;
  numberOfPeople: number;
  perPersonAmount: number;
  upiId: string;
  payerName?: string;
  note?: string;
  createdAt: number;
}
