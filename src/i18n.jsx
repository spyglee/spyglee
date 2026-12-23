import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { messages } from './messages.js';

export const languages = [
  { code: 'en', label: 'English' },
  { code: 'pl', label: 'Polski' },
  { code: 'hr', label: 'Hrvatski' },
  { code: 'uk', label: 'Українська' },
];

// Only a choice the visitor makes is kept here. The older 'spyglee-lang' key was written on
// every visit, chosen or not, so it says nothing about what the visitor wants and is ignored.
const choiceKey = 'spyglee-lang-choice';
// A language from a ?lang= link lasts for the visit, so the legal pages open in it too.
const linkKey = 'spyglee-lang-link';

const LanguageContext = createContext(null);

function supported(code) {
  return languages.some((language) => language.code === code) ? code : null;
}

// Storage can be unavailable, for example in some in-app browsers; the page must still open.
function readStorage(name, key) {
  try {
    return window[name].getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(name, key, value) {
  try {
    if (value == null) window[name].removeItem(key);
    else window[name].setItem(key, value);
  } catch {
    // Nothing to do: the choice just isn't remembered.
  }
}

// Order: ?lang= in the address, the visitor's own choice, the browser's languages, English.
function initialLanguage() {
  if (typeof window === 'undefined') return 'en';
  const linked = supported(new URLSearchParams(window.location.search).get('lang')?.toLowerCase());
  if (linked) {
    writeStorage('sessionStorage', linkKey, linked);
    return linked;
  }
  const saved =
    supported(readStorage('sessionStorage', linkKey)) ?? supported(readStorage('localStorage', choiceKey));
  if (saved) return saved;
  for (const tag of navigator.languages ?? [navigator.language]) {
    const match = supported(tag?.toLowerCase().split('-')[0]);
    if (match) return match;
  }
  return 'en';
}

function translate(language, key, vars) {
  let text = messages[language]?.[key] ?? messages.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, value);
    }
  }
  return text;
}

export function LanguageProvider({ children }) {
  const [language, setCurrent] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((code) => {
    writeStorage('localStorage', choiceKey, code);
    writeStorage('sessionStorage', linkKey, null);
    // A choice replaces the language in the address, so a reload doesn't undo it.
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
    }
    setCurrent(code);
  }, []);

  const t = useCallback((key, vars) => translate(language, key, vars), [language]);
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used within LanguageProvider');
  return value;
}

export function useT() {
  return useLanguage().t;
}
