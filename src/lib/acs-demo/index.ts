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
import type { LoaderFunctionArgs } from 'react-router';
import type { ShopperSearch } from '@/scapi';
import { fetchProductById } from '@/lib/api/products.server';
import { convertProductToProductSearchHit } from '@/lib/product/product-conversion';
import { matchIntent } from './matcher';
import { INTENTS_BY_ID } from './intents';

export interface AcsDemoResult {
    intentId: string;
    contextSentence: string;
    hits: ShopperSearch.schemas['ProductSearchHit'][];
}

/**
 * Attempt to match a search query to a curated ACS intent and fetch the
 * corresponding products from SCAPI.
 *
 * Returns null when:
 *  - The ACS_DEMO_ENABLED env var is not set to "true"
 *  - No intent matches the query
 *  - No products could be fetched for the matched intent
 */
export async function resolveAcsIntent(
    context: LoaderFunctionArgs['context'],
    query: string
): Promise<AcsDemoResult | null> {
    if (process.env.ACS_DEMO_ENABLED !== 'true') return null;

    const match = matchIntent(query);
    if (!match) return null;

    const intent = INTENTS_BY_ID.get(match.intentId);
    if (!intent) return null;

    const products = await Promise.all(intent.productIds.map((id) => fetchProductById(context, id)));

    const hits = products
        .filter((p): p is NonNullable<typeof p> => p !== null)
        .map((p) => convertProductToProductSearchHit(p));

    if (hits.length === 0) return null;

    return {
        intentId: intent.id,
        contextSentence: intent.contextSentence,
        hits,
    };
}
