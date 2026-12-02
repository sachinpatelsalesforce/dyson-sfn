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
import { useMemo } from 'react';
import type { ShopperSearch } from '@/scapi';
import { searchUrlBuilder } from '@/lib/url';
import { createCategoryUrlFromLegacyPath, createProductUrl, type SeoUrlContext } from '@/route-paths';
import { DYSON_MASTER_PRODUCT_IMAGES } from '@/lib/images/dyson-product-images';
import { matchIntent } from '@/lib/acs-demo/matcher';
import { INTENTS_BY_ID } from '@/lib/acs-demo/intents';
import { getProducts } from '@/components/shopper-agent/dyson-catalog';

// Simple transformation interface for UI purposes only
interface TransformedSuggestions {
    categorySuggestions: Array<{
        name: string;
        link: string;
        type: string;
        image?: string;
        parentCategoryName?: string;
    }>;
    productSuggestions: Array<{
        name: string;
        link: string;
        type: string;
        image?: string;
        price?: number;
        currency?: string;
    }>;
    phraseSuggestions: Array<{
        name: string;
        link: string;
        type: string;
        exactMatch?: boolean;
    }>;
    popularSearchSuggestions?: Array<{
        name: string;
        link: string;
        type: string;
        exactMatch?: boolean;
    }>;
    recentSearchSuggestions?: Array<{
        name: string;
        link: string;
        type: string;
        exactMatch?: boolean;
    }>;
    searchPhrase?: string;
}

/**
 * Hook to transform SCAPI SuggestionResult into component-ready format
 * Uses only official SDK types as input, minimal transformation for UI needs
 */
export function useTransformSearchSuggestions(
    data: ShopperSearch.schemas['SuggestionResult'] | null | undefined,
    seoUrlContext?: SeoUrlContext
): TransformedSuggestions | null {
    return useMemo(() => {
        if (!data) return null;

        const categorySuggestions =
            data.categorySuggestions?.categories?.map((cat) => {
                const image = cat.image as ShopperSearch.schemas['Image'] | undefined;
                return {
                    name: cat.name || '',
                    link: createCategoryUrlFromLegacyPath(
                        `/category/${encodeURIComponent(cat.id ?? '')}`,
                        seoUrlContext
                    ),
                    type: 'category',
                    image: image?.disBaseLink || image?.link,
                    parentCategoryName: cat.parentCategoryName,
                };
            }) || [];

        const productSuggestions =
            data.productSuggestions?.products
                ?.filter((product) => {
                    // Exclude products flagged as c_hideFromSearchResults (e.g. swatches)
                    const hideFlag = (product as { c_hideFromSearchResults?: boolean }).c_hideFromSearchResults;
                    return hideFlag !== true;
                })
                .map((product) => {
                    const image = product.image as ShopperSearch.schemas['Image'] | undefined;
                    // SFCC wraps externally-imported CDN URLs inside a DIS path it cannot serve:
                    //   https://edge.disstg.com/.../v{timestamp}/https://cdn-host/image.png
                    // Extract the embedded external URL when this pattern is present so that both
                    // the old suggestions-grid (DynamicImage) and the new overlay (plain <img>) get
                    // a URL that actually resolves.
                    const embeddedMatch = image?.disBaseLink?.match(/\/v\d+\/(https?:\/\/.+)$/);
                    const embeddedCdnUrl = embeddedMatch?.[1];
                    // If link is already absolute (external CDN), prefer it directly over disBaseLink.
                    const isExternalImage = image?.link?.startsWith('http');
                    const imageUrl =
                        embeddedCdnUrl || (isExternalImage ? image?.link : image?.disBaseLink || image?.link);
                    // SCAPI returns human-readable master IDs (e.g. "dyson-v15") for master products;
                    // these are not numeric Dyson SKUs, so a simple `primary/${id}.png` URL 404s.
                    // Look up the mapped CDN URL first, then fall back to constructing from a numeric ID.
                    const dysonCdnFallback = product.productId
                        ? (DYSON_MASTER_PRODUCT_IMAGES[product.productId] ??
                          `https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/${product.productId}.png`)
                        : undefined;
                    return {
                        name: product.productName || '',
                        link: createProductUrl(
                            {
                                productId: product.productId,
                                slug: product.slug,
                            },
                            seoUrlContext
                        ),
                        type: 'product',
                        image: imageUrl || dysonCdnFallback,
                        price: product.price,
                        currency: product.currency,
                    };
                }) || [];

        const phraseSuggestions =
            data.productSuggestions?.suggestedPhrases?.map((phrase) => ({
                name: phrase.phrase || '',
                link: searchUrlBuilder(phrase.phrase || ''),
                type: 'phrase',
                exactMatch: phrase.exactMatch,
            })) || [];

        // Einstein suggestions for popular and recent searches
        const popularSearchSuggestions =
            data.einsteinSuggestedPhrases?.popularSearchPhrases?.map((phrase) => ({
                type: 'popular' as const,
                name: phrase.phrase || '',
                link: searchUrlBuilder(phrase.phrase || ''),
                exactMatch: phrase.exactMatch,
            })) || [];

        const recentSearchSuggestions =
            data.einsteinSuggestedPhrases?.recentSearchPhrases?.map((phrase) => ({
                type: 'recent' as const,
                name: phrase.phrase || '',
                link: searchUrlBuilder(phrase.phrase || ''),
                exactMatch: phrase.exactMatch,
            })) || [];

        // ACS: if the query matches a demo intent, replace SCAPI product suggestions
        // with the curated catalog products so the dropdown is consistent with the results page.
        const acsMatch = data.searchPhrase ? matchIntent(data.searchPhrase) : null;
        const acsIntent = acsMatch ? INTENTS_BY_ID.get(acsMatch.intentId) : null;
        const resolvedProductSuggestions = acsIntent
            ? getProducts(acsIntent.productIds).map((product) => ({
                  name: product.name,
                  link: createProductUrl({ productId: product.sku, slug: product.slug }, seoUrlContext),
                  type: 'product',
                  image: product.image,
                  price: product.price,
                  currency: product.currency,
              }))
            : productSuggestions;

        return {
            categorySuggestions,
            productSuggestions: resolvedProductSuggestions,
            phraseSuggestions,
            ...(popularSearchSuggestions.length > 0 && { popularSearchSuggestions }),
            ...(recentSearchSuggestions.length > 0 && { recentSearchSuggestions }),
            searchPhrase: data.searchPhrase,
        };
    }, [data, seoUrlContext]);
}
