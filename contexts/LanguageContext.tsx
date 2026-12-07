

import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { GoogleGenAI, parseAiJson } from "../lib/ai";
import { Language } from '../types';
import { translations as englishTranslations } from '../translations';

const defaultTranslations = englishTranslations[Language.EN];

type TranslationsType = typeof defaultTranslations;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language, fromAdmin?: boolean) => void;
  t: TranslationsType;
  isTranslating: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: Language.EN,
  setLanguage: () => {},
  t: defaultTranslations,
  isTranslating: false,
});

// Helper to deep merge the AI translation with the English fallback to prevent crashes from incomplete translations.
const mergeTranslations = (base: any, incoming: any): any => {
    const merged = { ...base };

    for (const key in base) {
        if (Object.prototype.hasOwnProperty.call(base, key)) {
            const baseValue = base[key];
            const incomingValue = incoming[key];
            
            if (
                typeof baseValue === 'object' && baseValue !== null &&
                typeof incomingValue === 'object' && incomingValue !== null
            ) {
                merged[key] = mergeTranslations(baseValue, incomingValue);
            } else if (Object.prototype.hasOwnProperty.call(incoming, key) && typeof incomingValue === 'string') {
                 merged[key] = incomingValue;
            }
        }
    }
    return merged;
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const savedLang = localStorage.getItem('language');
    return (savedLang && Object.values(Language).includes(savedLang as Language)) 
      ? savedLang as Language 
      : Language.EN;
  });
  
  const [translationsCache, setTranslationsCache] = useState<Partial<Record<Language, TranslationsType>>>({
      [Language.EN]: defaultTranslations,
  });
  const [isTranslating, setIsTranslating] = useState(false);

  const setLanguage = async (lang: Language, fromAdmin = false) => {
      if (!fromAdmin) {
          localStorage.setItem('language_user_override', '1');
      } else {
          localStorage.removeItem('language_user_override');
      }
      if (lang === language || isTranslating) return;

      if (translationsCache[lang]) {
          setLanguageState(lang);
          return;
      }
      
      setIsTranslating(true);
      try {
          const ai = new GoogleGenAI();
          
          const languageMap: Record<string, string> = {
              [Language.FR]: 'French',
              [Language.PT]: 'Portuguese',
              [Language.ES]: 'Spanish',
              [Language.AR]: 'Arabic',
          };
          const targetLanguageName = languageMap[lang];

          if (!targetLanguageName) {
              setLanguageState(lang); // Should not happen with current setup
              return;
          }

          const prompt = `Translate the values in this JSON object from English to ${targetLanguageName}. Keep the JSON structure and keys exactly the same. Only translate the string values. For strings with placeholders like {{placeholder}}, keep the placeholder exactly as is in the translated string.

          ${JSON.stringify(defaultTranslations, null, 2)}
          `;
          
          let translatedJson: any;
          try {
              const response = await ai.models.generateContent({
                  model: "gemini-4-hydrogen",
                  contents: prompt,
                  config: {
                      responseMimeType: 'application/json',
                  }
              });
              translatedJson = parseAiJson(response.text);
          } catch (apiError: any) {
              console.warn(`Translation API unavailable for ${lang}, using mock translation. Error:`, apiError?.message || apiError);
              
              const createMockTranslations = (base: any, prefix: string): any => {
                  const mocked = { ...base };
                  for (const key in base) {
                      if (Object.prototype.hasOwnProperty.call(base, key)) {
                          const baseValue = base[key];
                          if (typeof baseValue === 'object' && baseValue !== null) {
                               mocked[key] = createMockTranslations(baseValue, prefix);
                          } else if (typeof baseValue === 'string') {
                               mocked[key] = `[${prefix}] ${baseValue}`;
                          }
                      }
                  }
                  return mocked;
              };
              
              translatedJson = createMockTranslations(defaultTranslations, lang.toUpperCase());
          }
          
          // Merge with English defaults to prevent crashes on incomplete AI response
          const completeTranslations = mergeTranslations(defaultTranslations, translatedJson);

          setTranslationsCache(prev => ({
              ...prev,
              [lang]: completeTranslations,
          }));
          setLanguageState(lang);

      } catch (error) {
          console.warn(`Failed to translate to ${lang}, falling back to English.`, error);
          setLanguageState(Language.EN);
      } finally {
          setIsTranslating(false);
      }
  };

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === Language.AR ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const handleAdminSync = (e: Event) => {
      const detail = (e as CustomEvent<{ defaultLanguage?: Language }>).detail;
      if (!detail?.defaultLanguage || !Object.values(Language).includes(detail.defaultLanguage)) return;
      const userLocked = localStorage.getItem('language_user_override') === '1';
      if (!userLocked) {
        setLanguage(detail.defaultLanguage, true);
      }
    };
    window.addEventListener('afriestate-admin-localization-sync', handleAdminSync);
    return () => window.removeEventListener('afriestate-admin-localization-sync', handleAdminSync);
  }, []);

  const t = useMemo(() => (translationsCache[language] || defaultTranslations), [language, translationsCache]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isTranslating }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslations = () => useContext(LanguageContext);