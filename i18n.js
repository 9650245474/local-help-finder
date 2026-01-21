// i18n.js
// -------------------------
// Central Language Manager
// -------------------------

const LANG_KEY = "lhf_language";

/**
 * All supported languages
 * Root cause fix: no hard-coded text anywhere else
 */
const DICTIONARY = {
  en: {
    app_title: "Local Help Finder",
    emergency: "Emergency",
    add_contact: "Add Contact",
    name: "Name",
    phone: "Phone Number",
    category: "Category",
    save: "Save",
    no_data: "No contacts found"
  },

  hi: {
    app_title: "लोकल हेल्प फ़ाइंडर",
    emergency: "आपातकाल",
    add_contact: "संपर्क जोड़ें",
    name: "नाम",
    phone: "फ़ोन नंबर",
    category: "श्रेणी",
    save: "सहेजें",
    no_data: "कोई संपर्क नहीं मिला"
  }
};

/**
 * Initialize language on app start
 * Called only once from app.js
 */
export function initLanguage() {
  const savedLang = localStorage.getItem(LANG_KEY);

  if (!savedLang || !DICTIONARY[savedLang]) {
    localStorage.setItem(LANG_KEY, "en"); // default
  }

  console.log("🌐 Language ready:", getCurrentLanguage());
}

/**
 * Get current language
 */
export function getCurrentLanguage() {
  return localStorage.getItem(LANG_KEY);
}

/**
 * Change language safely
 * Root cause fix: validation + persistence
 */
export function setLanguage(lang) {
  if (!DICTIONARY[lang]) {
    console.warn("Unsupported language:", lang);
    return;
  }

  localStorage.setItem(LANG_KEY, lang);
  console.log("🌐 Language switched to:", lang);
}

/**
 * Translate key
 * Root cause fix:
 * - Missing key fallback
 * - No runtime crash
 */
export function t(key) {
  const lang = getCurrentLanguage();
  const pack = DICTIONARY[lang];

  if (!pack) return key;
  if (!pack[key]) {
    console.warn(`Missing translation: ${key}`);
    return key;
  }

  return pack[key];
}

/**
 * Expose supported languages (future use)
 */
export function getSupportedLanguages() {
  return Object.keys(DICTIONARY);
}