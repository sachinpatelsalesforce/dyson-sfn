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

export interface AcsIntent {
    id: string;
    canonicalPhrase: string;
    contextSentence: string;
    paraphrases: string[];
    matchWords: string[];
    excludeWords: string[];
    productIds: string[];
}

export const INTENTS: AcsIntent[] = [
    {
        id: 'pet-hair-upholstery',
        canonicalPhrase: 'Pet hair on upholstery',
        contextSentence:
            'These vacuums are built to lift stubborn pet hair from sofas, carpets, and upholstery — with de-tangling technology so hair never wraps around the brush bar.',
        paraphrases: [
            'best vacuum for pet hair',
            'dog hair on sofa',
            'cat hair on furniture',
            'hair from pets on carpet',
        ],
        matchWords: [
            'pet',
            'dog',
            'cat',
            'animal',
            'fur',
            'shed',
            'shedding',
            'sofa',
            'couch',
            'upholstery',
            'fabric',
            'cushion',
        ],
        excludeWords: ['hair dryer', 'straighten', 'style', 'blowout', 'curl', 'purifier', 'air'],
        productIds: ['499087-01', '499085-01', '637722-01', '485296-01'],
    },
    {
        id: 'lightweight-stairs',
        canonicalPhrase: 'Lightweight vacuum for stairs',
        contextSentence:
            "Carrying a vacuum up and down stairs shouldn't be a workout. These slim, featherlight cordless models make stair cleaning effortless.",
        paraphrases: [
            'lightweight vacuum for stairs',
            'cordless for stairs',
            'easy to carry upstairs',
            'light vacuum cleaner',
        ],
        matchWords: ['stair', 'stairs', 'steps', 'lightweight', 'light weight', 'portable', 'carry', 'compact', 'slim'],
        excludeWords: ['robot', 'upright', 'mop', 'hair', 'purifier'],
        productIds: ['630917-01', '637722-01', '485296-01'],
    },
    {
        id: 'quick-everyday',
        canonicalPhrase: 'Quick everyday clean',
        contextSentence:
            'For daily pick-up after busy households, these grab-and-go cordless vacuums are always charged and ready — no lugging a full-size machine out of the cupboard.',
        paraphrases: [
            'quick clean',
            'everyday vacuum',
            'daily clean',
            'fast clean',
            'quick pick up',
            'crumbs on the floor',
        ],
        matchWords: [
            'quick',
            'fast',
            'everyday',
            'daily',
            'crumb',
            'crumbs',
            'easy',
            'convenient',
            'grab',
            'handy',
            'tidy',
        ],
        excludeWords: ['deep clean', 'stair', 'pet', 'mop', 'hair dryer', 'purifier'],
        productIds: ['637722-01', '637759-01', '499085-01', '630917-01'],
    },
    {
        id: 'sticky-hard-floor',
        canonicalPhrase: 'Sticky spills on hard floors',
        contextSentence:
            "Dry vacuuming alone won't shift sticky spills. These models combine powerful suction with a wet floor-washing head to vacuum and wash in a single pass.",
        paraphrases: [
            'wet spill on floor',
            'sticky floor',
            'mop and vacuum',
            'hard floor cleaning',
            'kitchen floor spill',
            'wash the floor',
        ],
        matchWords: [
            'sticky',
            'spill',
            'spills',
            'wet',
            'mop',
            'mop and vacuum',
            'hard floor',
            'tile',
            'laminate',
            'wash',
            'kitchen floor',
        ],
        excludeWords: ['carpet', 'rug', 'pet hair', 'stairs', 'purifier', 'hair dryer'],
        productIds: ['485296-01', '637759-01', '637722-01', '630917-01'],
    },
    {
        id: 'volumous-blowout',
        canonicalPhrase: 'Voluminous blowout at home',
        contextSentence:
            'Get salon-quality volume at home. These hair dryers use intelligent heat control and high-velocity airflow to lift the root and lock in body — without the heat damage of conventional dryers.',
        paraphrases: [
            'big blow dry',
            'voluminous hair',
            'hair volume',
            'blowout at home',
            'blow dry with volume',
            'lift and volume',
        ],
        matchWords: [
            'volume',
            'voluminous',
            'blowout',
            'blow out',
            'blow dry',
            'lift',
            'body',
            'full hair',
            'big hair',
        ],
        excludeWords: ['curl', 'curly', 'coily', 'straight', 'straighten', 'frizz', 'vacuum', 'purifier'],
        productIds: ['122614-01', '107833-01'],
    },
    {
        id: 'wet-to-straight',
        canonicalPhrase: 'Straighten hair while drying',
        contextSentence:
            'Skip the two-step routine. These styling tools dry and straighten simultaneously using controlled airflow instead of extreme heat plates — giving twice the shine with less damage.',
        paraphrases: [
            'dry and straighten',
            'wet hair straightener',
            'straighten while drying',
            'blow dry straight',
            'hair straightener',
        ],
        matchWords: [
            'straight',
            'straighten',
            'straightener',
            'sleek',
            'smooth',
            'frizz free',
            'frizz-free',
            'flat iron',
            'iron',
            'plates',
        ],
        excludeWords: ['curl', 'curly', 'coily', 'volume', 'blowout', 'vacuum', 'purifier'],
        productIds: ['650108-01', '408108-01'],
    },
    {
        id: 'natural-curl',
        canonicalPhrase: 'Define natural curls without frizz',
        contextSentence:
            'Engineered specifically for curly and coily textures, these dryers diffuse air evenly around curls to enhance definition, reduce frizz, and protect natural pattern.',
        paraphrases: [
            'curly hair dryer',
            'diffuser for curls',
            'coily hair',
            'define curls',
            'reduce frizz curly',
            'natural hair dryer',
        ],
        matchWords: [
            'curl',
            'curly',
            'curls',
            'coil',
            'coily',
            'coils',
            'afro',
            'natural hair',
            'diffuser',
            'frizz',
            'define',
            'pattern',
        ],
        excludeWords: ['straight', 'straighten', 'volume', 'blowout', 'vacuum', 'purifier'],
        productIds: ['122783-01', '598976-01'],
    },
    {
        id: 'bedroom-pollen',
        canonicalPhrase: 'Pollen and allergens in the bedroom',
        contextSentence:
            "If pollen and allergens are disrupting your sleep, these purifiers quietly filter the air down to 0.1 microns while you rest — capturing what you can't see.",
        paraphrases: [
            'bedroom air purifier',
            'pollen in bedroom',
            'hay fever air purifier',
            'allergy air filter',
            'purifier for sleeping',
        ],
        matchWords: [
            'pollen',
            'allerg',
            'allergen',
            'hay fever',
            'hayfever',
            'bedroom',
            'sleep',
            'sleeping',
            'night',
            'breathe',
            'asthma',
        ],
        excludeWords: ['vacuum', 'hair dryer', 'straighten', 'cooking', 'odour', 'smell', 'gas'],
        productIds: ['699290-01', '544903-01', '430516-01'],
    },
    {
        id: 'cooking-odours',
        canonicalPhrase: 'Cooking odours and fumes',
        contextSentence:
            'From fried food smells to VOCs from cleaning products, these purifiers combine HEPA filtration with activated carbon to capture gases and odours as well as particles.',
        paraphrases: [
            'cooking smells',
            'kitchen odours',
            'food smell purifier',
            'fumes from cooking',
            'VOC purifier',
            'gas and odour purifier',
        ],
        matchWords: [
            'odour',
            'odor',
            'smell',
            'smells',
            'cooking',
            'fume',
            'fumes',
            'kitchen',
            'voc',
            'gas',
            'nitrogen',
            'nox',
            'formaldehyde',
            'chemical',
        ],
        excludeWords: ['vacuum', 'hair dryer', 'bedroom', 'sleep', 'pollen', 'allerg'],
        productIds: ['544837-01', '544557-01', '430516-01'],
    },
    {
        id: 'quiet-nighttime',
        canonicalPhrase: 'Ultra-quiet for bedrooms and night use',
        contextSentence:
            'Whisper-quiet even on the highest setting, these purifiers run through the night without disturbing your sleep — so the air stays clean while you rest.',
        paraphrases: [
            'quiet air purifier',
            'silent purifier',
            'purifier for night',
            'quiet for bedroom',
            'purifier while sleeping',
            'noiseless purifier',
        ],
        matchWords: [
            'quiet',
            'silent',
            'silence',
            'noise',
            'noiseless',
            'whisper',
            'night',
            'overnight',
            'while sleeping',
            'sleep mode',
            'baby',
        ],
        excludeWords: ['vacuum', 'hair dryer', 'cooking', 'odour'],
        productIds: ['699290-01', '545814-01'],
    },
];

export const INTENTS_BY_ID = new Map<string, AcsIntent>(INTENTS.map((intent) => [intent.id, intent]));
