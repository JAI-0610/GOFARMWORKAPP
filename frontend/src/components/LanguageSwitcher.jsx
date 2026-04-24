import React from "react";
import { useI18n } from "../lib/i18n";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { Globe, Check } from "lucide-react";

const LABELS = { en: "English", kn: "ಕನ್ನಡ", hi: "हिन्दी" };

export const LanguageSwitcher = ({ variant = "ghost", size = "sm" }) => {
    const { lang, setLang, availableLangs } = useI18n();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant={variant}
                    size={size}
                    className="gap-1.5"
                    data-testid="language-switcher-btn"
                >
                    <Globe className="h-4 w-4" />
                    <span className="text-xs font-medium">{LABELS[lang]}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[160px]">
                {availableLangs.map((l) => (
                    <DropdownMenuItem
                        key={l}
                        onClick={() => setLang(l)}
                        data-testid={`lang-option-${l}`}
                        className="flex items-center justify-between"
                    >
                        <span style={{ fontFamily: l !== "en" ? '"Noto Sans Kannada", "Noto Sans Devanagari", sans-serif' : undefined }}>
                            {LABELS[l]}
                        </span>
                        {lang === l && <Check className="h-4 w-4 text-primary" />}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default LanguageSwitcher;
