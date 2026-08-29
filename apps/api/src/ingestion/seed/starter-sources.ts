import { NewsSourceType } from "../enums/news-source-type.enum";

export const STARTER_NEWS_SOURCES = [
  { name: "Nation Africa", url: "https://nation.africa/kenya/rss", type: NewsSourceType.RSS, language: "en", trustTier: 2, active: true },
  { name: "Europa Press", url: "https://www.europapress.es/rss/rss.aspx", type: NewsSourceType.RSS, language: "es", trustTier: 2, active: true },
  { name: "20 Minutes", url: "https://www.20minutes.fr/feeds/rss-une.xml", type: NewsSourceType.RSS, language: "fr", trustTier: 2, active: true },
  { name: "ScienceDaily", url: "https://www.sciencedaily.com/rss/all.xml", type: NewsSourceType.RSS, language: "en", trustTier: 1, active: true },
  { name: "The African Times", url: "https://theafricantimes.com/feed", type: NewsSourceType.RSS, language: "en", trustTier: 2, active: true },
  { name: "Airspace Africa", url: "https://www.airspace-africa.com/feed", type: NewsSourceType.RSS, language: "en", trustTier: 2, active: true },
  { name: "Washington Post (World)", url: "https://feeds.washingtonpost.com/rss/world", type: NewsSourceType.RSS, language: "en", trustTier: 1, active: true },
  { name: "MSN", url: "https://www.msn.com/en-us/feed", type: NewsSourceType.RSS, language: "en", trustTier: 3, active: false },
  { name: "BBC Amharic", url: "https://feeds.bbci.co.uk/amharic/rss.xml", type: NewsSourceType.RSS, language: "am", trustTier: 1, active: true },
  { name: "VOA Amharic", url: "https://amharic.voanews.com/api/zkuoqvrpjq", type: NewsSourceType.RSS, language: "am", trustTier: 1, active: true },
  { name: "DW Amharic", url: "https://rss.dw.com/rdf/rss-amh-all", type: NewsSourceType.RSS, language: "am", trustTier: 1, active: true },
  { name: "Fana Broadcasting Corporate", url: "https://www.fanabc.com/english/feed/", type: NewsSourceType.RSS, language: "en", trustTier: 2, active: true }
];
