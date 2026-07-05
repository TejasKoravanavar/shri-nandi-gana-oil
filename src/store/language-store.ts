import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { en } from '@/i18n/en';
import { kn } from '@/i18n/kn';

type Language = 'en' | 'kn';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const value = path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
  return typeof value === 'string' ? value : path;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (lang) => set({ language: lang }),
      t: (key: string) => {
        const translations = get().language === 'en' ? en : kn;
        return getNestedValue(translations as unknown as Record<string, unknown>, key);
      },
    }),
    {
      name: 'shri-nandi-language',
    }
  )
);
