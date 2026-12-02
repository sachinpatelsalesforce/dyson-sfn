/**
 * Copyright 2026 Salesforce, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { INTENTS } from './intents';

export interface MatchResult {
    intentId: string;
    score: number;
    matchedWords: string[];
}

/**
 * Lowercase, collapse whitespace, strip non-alphanumeric chars (except spaces).
 * Keeps multi-word phrases intact for substring matching.
 */
function normalize(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Returns true when `word` appears in `text` as a whole word (or whole phrase).
 * Single words use \b boundaries to avoid matching substrings (e.g. 'air' ≠ 'hair').
 * Multi-word phrases fall back to plain substring matching.
 */
function matchesWholeWord(text: string, word: string): boolean {
    if (word.includes(' ')) return text.includes(word);
    return new RegExp(`\\b${word}\\b`).test(text);
}

/**
 * Match a search query against the ACS intent catalogue.
 *
 * Scoring:
 *  - Each matchWord that appears (substring) in the normalised query scores +1.
 *    Prefix stems (e.g. "allerg") intentionally use substring matching so they
 *    hit derived words like "allergen" or "allergic".
 *  - excludeWords use whole-word matching so single-letter stems can't
 *    accidentally exclude unrelated queries (e.g. "air" won't exclude "hair").
 *  - The intent with the highest raw score wins.
 *  - On a tie, the intent listed first in INTENTS wins (priority order).
 *
 * Returns null when no intent scores at least 1.
 */
export function matchIntent(query: string): MatchResult | null {
    const normalized = normalize(query);
    let best: MatchResult | null = null;

    for (const intent of INTENTS) {
        const isExcluded = intent.excludeWords.some((word) => matchesWholeWord(normalized, normalize(word)));
        if (isExcluded) continue;

        const matchedWords = intent.matchWords.filter((word) => normalized.includes(normalize(word)));
        const score = matchedWords.length;

        if (score === 0) continue;

        if (!best || score > best.score) {
            best = { intentId: intent.id, score, matchedWords };
        }
    }

    return best;
}
