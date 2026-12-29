import { useEffect, useState } from "react";
export type Lang = "my" | "en";
export function useLanguage() {
  const [lang, setLang] = useState<Lang>(() => (typeof localStorage !== "undefined" && localStorage.getItem("zaria-lang") === "en" ? "en" : "my"));
  useEffect(() => { localStorage.setItem("zaria-lang", lang); document.documentElement.lang = lang === "en" ? "en" : "my"; }, [lang]);
  return { lang, setLang, en: lang === "en" };
}
