import { corpus, type Chunk } from "../content/corpus.ts";
import { tokenize } from "./tokenize.ts";

export type Hit = {
  id: string;
  title: string;
  url: string;
  text: string;
  score: number;
  matchedTerms: number;
};

type Indexed = {
  chunk: Chunk;
  tokens: Set<string>;
  titleTokens: Set<string>;
  aliasTokens: Set<string>;
};

const indexed: Indexed[] = corpus.map((chunk) => ({
  chunk,
  tokens: new Set(tokenize(`${chunk.title}\n${chunk.text}\n${chunk.aliases.join(" ")}`)),
  titleTokens: new Set(tokenize(chunk.title)),
  aliasTokens: new Set(tokenize(chunk.aliases.join(" "))),
}));

const documentFrequency = new Map<string, number>();
for (const entry of indexed) {
  for (const token of entry.tokens) {
    documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1);
  }
}

function idf(token: string): number {
  const df = documentFrequency.get(token) ?? 0;
  return Math.log((indexed.length + 1) / (df + 0.5));
}

export function retrieve(query: string): Hit[] {
  const queryTokens = tokenize(query);
  const hits: Hit[] = [];

  for (const entry of indexed) {
    let score = 0;
    let matchedTerms = 0;
    for (const token of queryTokens) {
      if (!entry.tokens.has(token)) continue;
      matchedTerms += 1;
      const weight = idf(token);
      score += weight;
      if (entry.titleTokens.has(token)) score += weight;
      if (entry.aliasTokens.has(token)) score += weight;
    }
    if (matchedTerms === 0) continue;
    hits.push({
      id: entry.chunk.id,
      title: entry.chunk.title,
      url: entry.chunk.url,
      text: entry.chunk.text,
      score,
      matchedTerms,
    });
  }

  hits.sort((a, b) => b.score - a.score || b.matchedTerms - a.matchedTerms);
  return hits;
}

export function selectHits(query: string): Hit[] {
  const hits = retrieve(query);
  const top = hits[0];
  if (!top || top.matchedTerms < 2) return [];
  return hits.filter((hit) => hit.score >= top.score * 0.45).slice(0, 4);
}
