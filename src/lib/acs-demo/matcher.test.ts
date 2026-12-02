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
import { describe, expect, it } from 'vitest';
import { matchIntent } from './matcher';

// ---------------------------------------------------------------------------
// Happy path — one confident query per intent
// ---------------------------------------------------------------------------
describe('matchIntent — happy path', () => {
    it.each([
        ['dog hair on fabric sofa', 'pet-hair-upholstery'],
        ['lightweight cordless vacuum for stairs', 'lightweight-stairs'],
        ['quick daily clean crumbs', 'quick-everyday'],
        ['sticky spill on hard floor mop', 'sticky-hard-floor'],
        ['blow dry with volume blowout', 'volumous-blowout'],
        ['straighten frizz free hair', 'wet-to-straight'],
        ['curly hair diffuser', 'natural-curl'],
        ['pollen in bedroom allergy', 'bedroom-pollen'],
        ['cooking smells in kitchen odour', 'cooking-odours'],
        ['quiet purifier for night', 'quiet-nighttime'],
    ])('"%s" → %s', (query, expectedId) => {
        const result = matchIntent(query);
        expect(result?.intentId).toBe(expectedId);
    });
});

// ---------------------------------------------------------------------------
// Exclusion cases — excludeWords prevent cross-category matches
// ---------------------------------------------------------------------------
describe('matchIntent — exclusions', () => {
    it('hair dryer query does not match any vacuum intent', () => {
        // "hair dryer" is an excludeWord on vacuum intents
        const result = matchIntent('hair dryer for curly hair');
        expect(result?.intentId).toBe('natural-curl');
    });

    it('"vacuum" excludeWord prevents quiet-nighttime matching a robot vacuum query', () => {
        // "vacuum" is an excludeWord for quiet-nighttime
        const result = matchIntent('quiet robot vacuum cleaner');
        expect(result).toBeNull();
    });

    it('"purifier" excludeWord prevents pet intent matching "air purifier for pet odour"', () => {
        // "purifier" is an excludeWord on pet-hair-upholstery
        const result = matchIntent('air purifier for pet odour');
        // Should land on cooking-odours (odour matchWord) not pet-hair-upholstery
        expect(result?.intentId).not.toBe('pet-hair-upholstery');
    });
});

// ---------------------------------------------------------------------------
// Word-boundary fix — "air" must not exclude queries containing "hair"
// ---------------------------------------------------------------------------
describe('matchIntent — word boundary on excludeWords', () => {
    it('"air" excludeWord does not trigger on "hair" substring', () => {
        const result = matchIntent('pet hair on sofa');
        expect(result?.intentId).toBe('pet-hair-upholstery');
    });

    it('"air purifier for bedroom pollen" still hits bedroom-pollen', () => {
        const result = matchIntent('air purifier for bedroom pollen');
        expect(result?.intentId).toBe('bedroom-pollen');
    });
});

// ---------------------------------------------------------------------------
// Prefix stem matching — partial matchWords cover derived forms
// ---------------------------------------------------------------------------
describe('matchIntent — prefix stems', () => {
    it('"allergen" matches "allerg" stem → bedroom-pollen', () => {
        expect(matchIntent('allergen filter for sleeping')?.intentId).toBe('bedroom-pollen');
    });

    it('"allergic" matches "allerg" stem → bedroom-pollen', () => {
        expect(matchIntent('I am allergic and need a bedroom purifier')?.intentId).toBe('bedroom-pollen');
    });

    it('"shedding" matches "shed" stem → pet-hair-upholstery', () => {
        expect(matchIntent('my cat is shedding on the couch')?.intentId).toBe('pet-hair-upholstery');
    });
});

// ---------------------------------------------------------------------------
// Multi-word phrase matching in matchWords and excludeWords
// ---------------------------------------------------------------------------
describe('matchIntent — multi-word phrases', () => {
    it('"hard floor" (two-word matchWord) scores for sticky-hard-floor', () => {
        const result = matchIntent('cleaning hard floor every day');
        expect(result?.intentId).toBe('sticky-hard-floor');
    });

    it('"hay fever" (two-word matchWord) scores for bedroom-pollen', () => {
        expect(matchIntent('hay fever is making it hard to sleep')?.intentId).toBe('bedroom-pollen');
    });

    it('"hair dryer" (two-word excludeWord) prevents pet match even though "hair" appears', () => {
        const result = matchIntent('hair dryer for my dog grooming');
        // "hair dryer" is in excludeWords for pet-hair-upholstery
        expect(result?.intentId).not.toBe('pet-hair-upholstery');
    });
});

// ---------------------------------------------------------------------------
// Highest score wins — more keyword matches beat fewer
// ---------------------------------------------------------------------------
describe('matchIntent — scoring', () => {
    it('a query with 3 bedroom-pollen hits beats 1 quiet-nighttime hit', () => {
        // "pollen", "allerg", "bedroom" → score 3 for bedroom-pollen
        // "quiet" → score 1 for quiet-nighttime
        const result = matchIntent('quiet bedroom pollen allergy');
        expect(result?.intentId).toBe('bedroom-pollen');
        expect(result?.score).toBeGreaterThanOrEqual(2);
    });

    it('score reflects the number of matched keywords', () => {
        const single = matchIntent('pollen');
        const multi = matchIntent('pollen allergy bedroom sleep');
        expect(multi?.score ?? 0).toBeGreaterThan(single?.score ?? 0);
    });
});

// ---------------------------------------------------------------------------
// Case insensitivity and punctuation stripping
// ---------------------------------------------------------------------------
describe('matchIntent — normalisation', () => {
    it('handles all-caps query', () => {
        expect(matchIntent('PET HAIR ON THE SOFA')?.intentId).toBe('pet-hair-upholstery');
    });

    it('handles mixed case with punctuation', () => {
        expect(matchIntent("I've got sticky spill on my floor!")?.intentId).toBe('sticky-hard-floor');
    });

    it('handles trailing/leading whitespace', () => {
        expect(matchIntent('  curly hair diffuser  ')?.intentId).toBe('natural-curl');
    });
});

// ---------------------------------------------------------------------------
// No-match cases
// ---------------------------------------------------------------------------
describe('matchIntent — no match', () => {
    it('returns null for a generic brand query', () => {
        expect(matchIntent('dyson sale')).toBeNull();
    });

    it('returns null for a product category with no intent', () => {
        expect(matchIntent('headphones')).toBeNull();
    });

    it('returns null for an empty string', () => {
        expect(matchIntent('')).toBeNull();
    });

    it('returns null for whitespace only', () => {
        expect(matchIntent('   ')).toBeNull();
    });
});
