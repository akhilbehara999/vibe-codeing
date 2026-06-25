import {
  Utensils, Briefcase, GraduationCap, Banknote,
  Smartphone, Globe, User, FileText, HelpCircle
} from 'lucide-react';
import type { ScannedQR } from '../types';

export const COLLECTIONS = {
  restaurants: {
    id: 'restaurants',
    name: 'Restaurants',
    icon: Utensils,
    color: '#FF6B6B',
    keywords: ['zomato', 'swiggy', 'ubereats', 'restaurant', 'menu', 'food', 'cafe', 'dine', 'eatery'],
    domains: ['zomato.com', 'swiggy.com', 'ubereats.com', 'doordash.com'],
    priority: 1
  },
  work: {
    id: 'work',
    name: 'Work',
    icon: Briefcase,
    color: '#4A6FA5',
    keywords: ['meeting', 'office', 'conference', 'workspace'],
    domains: ['zoom.us', 'teams.microsoft.com', 'meet.google.com', 'slack.com'],
    types: ['wifi'],
    fileExtensions: ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'],
    priority: 2
  },
  study: {
    id: 'study',
    name: 'Study',
    icon: GraduationCap,
    color: '#9DBF9E',
    keywords: ['lecture', 'class', 'course', 'assignment', 'exam', 'study', 'notes', 'homework'],
    domains: ['.edu', 'classroom.google.com', 'moodle', 'canvas', 'blackboard'],
    priority: 3
  },
  payments: {
    id: 'payments',
    name: 'Payments',
    icon: Banknote,
    color: '#FD8A6B',
    keywords: ['upi', 'payment', 'pay'],
    patterns: [
      /upi:\/\//i,
      /@paytm/i,
      /@ybl/i,
      /@okaxis/i,
      /@okhdfcbank/i,
      /@okicici/i
    ],
    domains: ['paytm.com', 'phonepe.com', 'googlepay.com'],
    types: ['split_bill'],
    priority: 4
  },
  apps: {
    id: 'apps',
    name: 'Apps',
    icon: Smartphone,
    color: '#2B50AA',
    keywords: ['download', 'install', 'app'],
    domains: ['play.google.com/store', 'apps.apple.com'],
    fileExtensions: ['.apk'],
    priority: 5
  },
  contacts: {
    id: 'contacts',
    name: 'Contacts',
    icon: User,
    color: '#008F7A',
    types: ['vcard', 'contact'],
    patterns: [/^BEGIN:VCARD/i, /^tel:/i],
    priority: 6
  },
  documents: {
    id: 'documents',
    name: 'Documents',
    icon: FileText,
    color: '#BDC3C7',
    domains: ['drive.google.com', 'dropbox.com', 'onedrive.com', 'docs.google.com'],
    fileExtensions: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'],
    priority: 7
  },
  websites: {
    id: 'websites',
    name: 'Websites',
    icon: Globe,
    color: '#888888',
    types: ['url'],
    priority: 8
  },
  other: {
    id: 'other',
    name: 'Other',
    icon: HelpCircle,
    color: '#CCCCCC',
    priority: 99
  }
};

export function categorizeQR(qrData: Partial<ScannedQR>): string {
  const { type, content } = qrData;
  if (!content) return 'other';

  const lowerContent = content.toLowerCase();

  // Check each collection by priority
  const sortedCollections = Object.entries(COLLECTIONS)
    .sort(([, a], [, b]) => (a as any).priority - (b as any).priority);

  for (const [key, collection] of sortedCollections) {
    if (key === 'other' || key === 'websites') continue;

    const col = collection as any;

    // Check type match
    if (col.types?.includes(type)) {
      return col.id;
    }

    // Check regex patterns
    if (col.patterns) {
      if (col.patterns.some((pattern: RegExp) => pattern.test(content))) {
        return col.id;
      }
    }

    // Check keywords
    if (col.keywords) {
      if (col.keywords.some((keyword: string) => lowerContent.includes(keyword))) {
        return col.id;
      }
    }

    // Check domains
    if (col.domains) {
      if (col.domains.some((domain: string) => lowerContent.includes(domain))) {
        return col.id;
      }
    }

    // Check file extensions
    if (col.fileExtensions) {
      if (col.fileExtensions.some((ext: string) => lowerContent.endsWith(ext))) {
        return col.id;
      }
    }
  }

  // Fallback
  if (type === 'url') return 'websites';
  return 'other';
}
