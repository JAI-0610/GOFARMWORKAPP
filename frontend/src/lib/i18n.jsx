import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import en from "../locales/en.json";
import kn from "../locales/kn.json";
import hi from "../locales/hi.json";

const LANGS = { en, kn, hi };
const I18nContext = createContext(null);

export const I18nProvider = ({ children }) => {
    const [lang, setLang] = useState(() => localStorage.getItem("gfw_lang") || "en");

    useEffect(() => {
        localStorage.setItem("gfw_lang", lang);
        document.documentElement.lang = lang;
    }, [lang]);

    const t = useMemo(() => {
        return (key, fallback = key) => {
            const dict = LANGS[lang] || LANGS.en;
            const parts = key.split(".");
            let cur = dict;
            for (const p of parts) {
                if (cur == null) break;
                cur = cur[p];
            }
            if (typeof cur === "string") return cur;
            // Fallback to English
            let enCur = LANGS.en;
            for (const p of parts) {
                if (enCur == null) break;
                enCur = enCur[p];
            }
            return typeof enCur === "string" ? enCur : fallback;
        };
    }, [lang]);

    return (
        <I18nContext.Provider value={{ lang, setLang, t, availableLangs: ["en", "kn", "hi"] }}>
            {children}
        </I18nContext.Provider>
    );
};

export const useI18n = () => useContext(I18nContext);
