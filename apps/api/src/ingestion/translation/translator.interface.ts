export interface Translator {
  translateToEnglish(text: string, sourceLanguage: string): Promise<string>;
}
