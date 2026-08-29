// Maps our short ISO 639-1 language codes to NLLB-200 FLORES-200 codes.
// https://github.com/facebookresearch/flores/blob/main/flores200/README.md
export const NLLB_LANGUAGE_CODES: Record<string, string> = {
  en: "eng_Latn",
  am: "amh_Ethi",
  fr: "fra_Latn",
  es: "spa_Latn",
  ar: "arb_Arab",
  sw: "swh_Latn",
  om: "gaz_Latn",
  ti: "tir_Ethi"
};

export function resolveNllbCode(languageCode: string): string {
  return NLLB_LANGUAGE_CODES[languageCode] ?? "eng_Latn";
}
