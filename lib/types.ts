export type Word = {
  en: string; ipa: string; sv: string; tr: string;
  enDef: string; enEx: string; svEx: string; svExTr: string;
};
export type StoryData = { words: Word[]; story: { en: string[]; sv: string[] } };
