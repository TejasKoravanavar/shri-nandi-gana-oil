'use client';

import { useLanguageStore } from '@/store/language-store';
import { Button } from '@/components/ui/button';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguageStore();

  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-[#c8a45e] hover:text-[#b8943e] hover:bg-emerald-950/20 font-medium font-serif text-sm"
      onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
    >
      {language === 'en' ? 'ಕನ್ನಡ' : 'English'}
    </Button>
  );
}
