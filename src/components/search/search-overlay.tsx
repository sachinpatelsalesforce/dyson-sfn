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
/* oxlint-disable custom/color-linter */
import type { ReactElement, ReactNode } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '@/lib/currency';
import { useSite } from '@salesforce/storefront-next-runtime/site-context';
import { cn } from '@/lib/utils';
import { DYSON_MASTER_PRODUCT_IMAGES } from '@/lib/images/dyson-product-images';
import { searchUrlBuilder } from '@/lib/url';

// Minimum query length before we fetch suggestions (must match search.tsx constant)
const SUGGESTIONS_MIN_LENGTH = 3;

// --- Types ------------------------------------------------------------------

interface PhraseSugg {
    name: string;
    link: string;
}
interface CategorySugg {
    name: string;
    link: string;
}
interface ProductSugg {
    name: string;
    link: string;
    image?: string;
    price?: number;
}

export interface OverlaySuggestions {
    phraseSuggestions: PhraseSugg[];
    categorySuggestions: CategorySugg[];
    productSuggestions: ProductSugg[];
    searchPhrase?: string;
}

export interface SearchOverlayProps {
    query: string;
    isLoading: boolean;
    suggestions: OverlaySuggestions | null;
    onClose: () => void;
    onNavigate: (link: string) => void;
    highlightedIndex: number;
    onHighlightChange: (index: number) => void;
}

// --- Helpers ----------------------------------------------------------------

function highlightMatch(text: string, query: string): ReactElement {
    if (!query) return <span>{text}</span>;
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const idx = lowerText.indexOf(lowerQuery);
    if (idx === -1) return <span>{text}</span>;
    return (
        <span>
            {text.slice(0, idx)}
            <strong className="font-semibold">{text.slice(idx, idx + query.length)}</strong>
            {text.slice(idx + query.length)}
        </span>
    );
}

// --- Curated empty-state data -----------------------------------------------

const CURATED_SEARCHES: PhraseSugg[] = [
    { name: 'Cordless vacuum', link: searchUrlBuilder('cordless vacuum') },
    { name: 'Hair dryer', link: searchUrlBuilder('hair dryer') },
    { name: 'Air purifier', link: searchUrlBuilder('air purifier') },
    { name: 'Hair straightener', link: searchUrlBuilder('hair straightener') },
    { name: 'Headphones', link: searchUrlBuilder('headphones') },
];

const STATIC_CATEGORIES: CategorySugg[] = [
    { name: 'Cordless vacuums', link: searchUrlBuilder('cordless vacuum') },
    { name: 'Hair care', link: searchUrlBuilder('hair dryer') },
    { name: 'Air purifiers', link: searchUrlBuilder('air purifier') },
    { name: 'Headphones', link: searchUrlBuilder('dyson zone headphones') },
    { name: 'Robot vacuums', link: searchUrlBuilder('robot vacuum') },
];

const FEATURED_PRODUCTS: ProductSugg[] = [
    {
        name: 'Dyson V15 Detect™ Absolute',
        link: searchUrlBuilder('Dyson V15 Detect'),
        image: DYSON_MASTER_PRODUCT_IMAGES['dyson-v15'],
    },
    {
        name: 'Dyson Supersonic Nural™ hair dryer',
        link: searchUrlBuilder('Dyson Supersonic Nural'),
        image: DYSON_MASTER_PRODUCT_IMAGES['dyson-supersonic-nural'],
    },
    {
        name: 'Dyson Corrale™ hair straightener',
        link: searchUrlBuilder('Dyson Corrale hair straightener'),
        image: DYSON_MASTER_PRODUCT_IMAGES['dyson-corrale'],
    },
    {
        name: 'Dyson Airwrap™ multi-styler',
        link: searchUrlBuilder('Dyson Airwrap'),
        image: DYSON_MASTER_PRODUCT_IMAGES['dyson-airwrap-origin'],
    },
];

// --- Skeleton ---------------------------------------------------------------

function OverlaySkeleton(): ReactElement {
    return (
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 pr-8 animate-pulse">
            <div className="sm:w-56 shrink-0 space-y-3">
                <div className="h-3 w-24 bg-gray-200 rounded" />
                <div className="h-px bg-gray-200 w-full" />
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-4 bg-gray-200 rounded w-4/5" />
                ))}
                <div className="mt-6 h-3 w-20 bg-gray-200 rounded" />
                <div className="h-px bg-gray-200 w-full" />
                {[1, 2].map((i) => (
                    <div key={i} className="h-4 bg-gray-200 rounded w-3/4" />
                ))}
            </div>
            <div className="flex-1 space-y-3">
                <div className="h-3 w-16 bg-gray-200 rounded" />
                <div className="h-px bg-gray-200 w-full" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="space-y-2">
                            <div className="aspect-square bg-gray-200 rounded" />
                            <div className="h-3 bg-gray-200 rounded" />
                            <div className="h-3 bg-gray-200 rounded w-2/3" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// --- Sub-components ---------------------------------------------------------

function SectionHeading({ children }: { children: ReactNode }): ReactElement {
    return (
        <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">{children}</p>
            <div className="mt-2 h-px bg-gray-200" />
        </div>
    );
}

function SuggestionButton({
    children,
    onClick,
    onMouseEnter,
    highlighted,
}: {
    children: ReactNode;
    onClick: () => void;
    onMouseEnter?: () => void;
    highlighted?: boolean;
}): ReactElement {
    return (
        <button
            type="button"
            onClick={onClick}
            onMouseEnter={onMouseEnter}
            style={{ color: '#111827' }}
            className={cn(
                'w-full text-left text-sm py-1 px-1 rounded transition-colors hover:bg-gray-100',
                highlighted && 'bg-gray-100'
            )}>
            {children}
        </button>
    );
}

function ProductCard({
    product,
    language,
    currency,
    onNavigate,
}: {
    product: ProductSugg;
    language: string;
    currency: string;
    onNavigate: (link: string) => void;
}): ReactElement {
    const { t } = useTranslation('common');
    return (
        <button type="button" onClick={() => onNavigate(product.link)} className="text-left group w-full">
            <div className="bg-gray-100 rounded aspect-square flex items-center justify-center overflow-hidden mb-2">
                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name || t('productImageAlt')}
                        className="w-full h-full object-contain"
                        loading="eager"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-200" />
                )}
            </div>
            <p className="text-xs font-semibold text-gray-900 line-clamp-2 group-hover:underline leading-tight">
                {product.name}
            </p>
            {product.price != null && (
                <p className="text-xs text-gray-500 mt-1">{formatCurrency(product.price, language, currency)}</p>
            )}
        </button>
    );
}

// --- Main component ---------------------------------------------------------

export default function SearchOverlay({
    query,
    isLoading,
    suggestions,
    onClose,
    onNavigate,
    highlightedIndex,
    onHighlightChange,
}: SearchOverlayProps): ReactElement {
    const { i18n } = useTranslation('common');
    const { currency } = useSite();

    const trimmedQuery = query.trim();
    const hasQuery = trimmedQuery.length >= SUGGESTIONS_MIN_LENGTH;

    const phrases = suggestions?.phraseSuggestions.slice(0, 4) ?? [];
    const categories = suggestions?.categorySuggestions.slice(0, 5) ?? [];
    const products = suggestions?.productSuggestions.slice(0, 4) ?? [];

    const hasResults = Boolean(phrases.length || categories.length || products.length);
    const noResults = hasQuery && !isLoading && suggestions != null && !hasResults;

    // What to show in sidebar and product grid
    const displayPhrases = hasQuery ? phrases : CURATED_SEARCHES;
    // Show SCAPI categories when available; fall back to static Dyson categories otherwise
    const displayCategories = hasQuery ? (categories.length > 0 ? categories : STATIC_CATEGORIES) : [];
    const displayProducts = hasQuery ? products : FEATURED_PRODUCTS;
    const sidebarLabel = hasQuery ? 'Suggestions' : 'Popular searches';
    const productLabel = hasQuery ? 'Products' : 'Featured products';

    return (
        <div
            className="bg-white text-gray-900 border-b border-gray-200 shadow-lg"
            role="dialog"
            aria-label="Search suggestions"
            aria-modal="true">
            <div className="section-container relative py-6">
                {/* Close button */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close search"
                    className="absolute right-0 top-5 p-2 text-gray-400 hover:text-gray-900 transition-colors">
                    <X className="size-5" />
                </button>

                {isLoading && hasQuery ? (
                    <OverlaySkeleton />
                ) : noResults ? (
                    // No-results state
                    <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 pr-8">
                        <div className="sm:w-56 shrink-0">
                            <p className="text-sm text-gray-500">
                                No results for &ldquo;
                                <span className="font-semibold text-gray-900">{trimmedQuery}</span>
                                &rdquo;
                            </p>
                        </div>
                        <div className="flex-1 min-w-0">
                            <SectionHeading>Try searching for</SectionHeading>
                            <ul className="mt-3 space-y-1">
                                {CURATED_SEARCHES.slice(0, 4).map((s) => (
                                    <li key={s.link}>
                                        <SuggestionButton onClick={() => onNavigate(s.link)}>{s.name}</SuggestionButton>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ) : (
                    // Main layout: sidebar + products
                    <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 pr-8">
                        {/* LEFT SIDEBAR */}
                        <div className="sm:w-56 shrink-0">
                            {displayPhrases.length > 0 && (
                                <div className={displayCategories.length > 0 ? 'mb-5' : ''}>
                                    <SectionHeading>{sidebarLabel}</SectionHeading>
                                    <ul className="mt-3 space-y-1">
                                        {displayPhrases.map((s, i) => (
                                            <li key={s.link}>
                                                <SuggestionButton
                                                    onClick={() => onNavigate(s.link)}
                                                    onMouseEnter={() => onHighlightChange(i)}
                                                    highlighted={hasQuery && highlightedIndex === i}>
                                                    {hasQuery ? highlightMatch(s.name, trimmedQuery) : s.name}
                                                </SuggestionButton>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {displayCategories.length > 0 && (
                                <div>
                                    <SectionHeading>Categories</SectionHeading>
                                    <ul className="mt-3 space-y-1">
                                        {displayCategories.map((cat) => (
                                            <li key={cat.link}>
                                                <SuggestionButton onClick={() => onNavigate(cat.link)}>
                                                    {cat.name}
                                                </SuggestionButton>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* RIGHT: PRODUCTS */}
                        <div className="flex-1 min-w-0">
                            <SectionHeading>{productLabel}</SectionHeading>
                            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {displayProducts.map((p) => (
                                    <ProductCard
                                        key={p.link}
                                        product={p}
                                        language={i18n.language}
                                        currency={currency}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Bottom "Search for X" row — only shown when typing */}
                {trimmedQuery.length > 0 && !noResults && (
                    <div className="mt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => onNavigate(searchUrlBuilder(trimmedQuery))}
                            className="w-full flex items-center justify-between py-4 pr-8 text-sm text-gray-700 hover:text-gray-900 group transition-colors">
                            <span>
                                Search for &ldquo;
                                <span className="font-semibold text-gray-900">{trimmedQuery}</span>
                                &rdquo;
                            </span>
                            <ChevronRight className="size-4 text-gray-400 group-hover:text-gray-900 transition-colors" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
