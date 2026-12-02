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
import {
    type FormEvent,
    type ReactElement,
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { useNavigate } from '@/hooks/use-navigate';
import debounce from 'lodash.debounce';
import { Input } from '@/components/ui/input';
import { Search as SearchIcon, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearchSuggestions } from '@/hooks/use-search-suggestions';
import { useTransformSearchSuggestions } from '@/hooks/use-transform-search-suggestions';
import { useSeoUrlContext } from '@/hooks/use-seo-url-context';
import { useConfig } from '@salesforce/storefront-next-runtime/config';
import { cn, getSessionJSONItem, setSessionJSONItem } from '@/lib/utils';
import { getSeoSlugExpansion } from '@/lib/seo/scapi-slugs';
import { UITarget } from '@/targets/ui-target';

const LazySearchOverlay = lazy(() => import('@/components/search/search-overlay'));

const RECENT_SEARCH_LIMIT = 5;
const RECENT_SEARCH_KEY = 'recent-search-key';
const RECENT_SEARCH_MIN_LENGTH = 3;

const ACS_PHRASES = [
    'pet hair on the sofa…',
    'quiet purifier for night…',
    'blow dry with volume…',
    'sticky spill on hard floor…',
    'curly hair diffuser…',
    'pollen in bedroom…',
    'lightweight vacuum for stairs…',
    'cooking smells in kitchen…',
];

export default function SearchBar(): ReactElement {
    const { t } = useTranslation('header');
    const navigate = useNavigate();
    const config = useConfig();
    const seoUrlContext = useSeoUrlContext();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [query, setQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    // Defers mounting the Suspense subtree until first user interaction for performance
    const [hasEverFocused, setHasEverFocused] = useState(false);
    const queryRef = useRef(query);
    const refetchRef = useRef<() => Promise<void>>(() => Promise.resolve());
    // Set when Escape closes the panel so the focus we return to the input does not immediately
    // reopen it via the input's onFocus handler. Cleared on the next real focus.
    const suppressReopenRef = useRef(false);
    // Refs for the native keydown listener (avoids stale closure issues)
    const showSuggestionsRef = useRef(showSuggestions);
    const highlightedIndexRef = useRef(highlightedIndex);
    const transformedSuggestionsRef = useRef<ReturnType<typeof useTransformSearchSuggestions>>(null);
    const searchInputId = `header-search-input-${useId()}`;

    // Typewriter animated placeholder — directly updates input.placeholder via DOM ref
    const showAnim = query.length === 0 && !showSuggestions;

    useEffect(() => {
        const maybel = inputRef.current;
        if (!maybel) return;
        // Cast after null guard — TypeScript doesn't narrow const bindings inside closures
        const inputEl = maybel as HTMLInputElement;
        if (!showAnim) {
            inputEl.placeholder = t('searchPlaceholder');
            return;
        }
        let phraseIdx = 0;
        let charIdx = 0;
        let phase: 'typing' | 'pausing' | 'deleting' | 'waiting' = 'typing';
        let timeout: ReturnType<typeof setTimeout>;
        function tick() {
            const phrase = ACS_PHRASES[phraseIdx];
            if (phase === 'typing') {
                charIdx++;
                inputEl.placeholder = `${phrase.slice(0, charIdx)}|`;
                if (charIdx >= phrase.length) {
                    phase = 'pausing';
                    timeout = setTimeout(tick, 1800);
                } else {
                    timeout = setTimeout(tick, 55);
                }
            } else if (phase === 'pausing') {
                phase = 'deleting';
                timeout = setTimeout(tick, 35);
            } else if (phase === 'deleting') {
                charIdx--;
                inputEl.placeholder = charIdx > 0 ? `${phrase.slice(0, charIdx)}|` : '';
                if (charIdx <= 0) {
                    phase = 'waiting';
                    phraseIdx = (phraseIdx + 1) % ACS_PHRASES.length;
                    timeout = setTimeout(tick, 420);
                } else {
                    timeout = setTimeout(tick, 32);
                }
            } else {
                phase = 'typing';
                timeout = setTimeout(tick, 55);
            }
        }
        inputEl.placeholder = '';
        timeout = setTimeout(tick, 600);
        return () => {
            clearTimeout(timeout);
            inputEl.placeholder = t('searchPlaceholder');
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showAnim]);

    const {
        data: suggestions,
        refetch,
        isLoading,
    } = useSearchSuggestions({
        q: query,
        expand: ['images', 'prices', 'custom_product_properties', ...getSeoSlugExpansion(config.url?.seoRoutes)],
        includeEinsteinSuggestedPhrases: true,
        enabled: query.trim().length >= RECENT_SEARCH_MIN_LENGTH,
        includedCustomProductProperties: ['c_hideFromSearchResults'],
    });

    const transformedSuggestions = useTransformSearchSuggestions(suggestions, seoUrlContext);

    useEffect(() => {
        queryRef.current = query;
        refetchRef.current = refetch;
    }, [query, refetch]);

    useEffect(() => {
        showSuggestionsRef.current = showSuggestions;
        highlightedIndexRef.current = highlightedIndex;
        transformedSuggestionsRef.current = transformedSuggestions;
    }, [showSuggestions, highlightedIndex, transformedSuggestions]);

    // Lock body scroll while the overlay is open
    useEffect(() => {
        document.body.style.overflow = showSuggestions ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [showSuggestions]);

    const saveRecentSearch = useCallback((searchText: string) => {
        let searches = getSessionJSONItem<string[]>(RECENT_SEARCH_KEY) || [];
        searches = searches.filter((saved) => searchText.toLowerCase() !== saved.toLowerCase());
        searches = [searchText, ...searches].slice(0, RECENT_SEARCH_LIMIT);
        setSessionJSONItem(RECENT_SEARCH_KEY, searches);
    }, []);

    const debouncedRefetch = useMemo(() => {
        return debounce(() => {
            const currentQuery = queryRef.current;
            if (currentQuery.trim().length >= RECENT_SEARCH_MIN_LENGTH) {
                void refetchRef.current();
            }
        }, config.pages.search.suggestionsDebounce);
    }, [config.pages.search.suggestionsDebounce]);

    useEffect(() => {
        if (query.trim().length >= RECENT_SEARCH_MIN_LENGTH) {
            debouncedRefetch();
        } else {
            debouncedRefetch.cancel();
        }

        return () => {
            debouncedRefetch.cancel();
        };
    }, [query, debouncedRefetch]);

    // Opens the overlay whenever the input is focused (empty state supported via curated content)
    const shouldOpenPopover = useCallback(() => {
        if (suppressReopenRef.current) {
            suppressReopenRef.current = false;
            return;
        }
        if (document.activeElement === inputRef.current) {
            setShowSuggestions(true);
        }
    }, []);

    const handleFocus = useCallback(() => {
        setHasEverFocused(true);
        shouldOpenPopover();
    }, [shouldOpenPopover]);

    const handleInputChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setQuery(value);
            setHighlightedIndex(-1);
            shouldOpenPopover();
        },
        [shouldOpenPopover]
    );

    const handleSubmit = useCallback(
        (e: FormEvent) => {
            e.preventDefault();
            if (inputRef.current?.value?.trim()) {
                const searchQuery = inputRef.current.value.trim();
                saveRecentSearch(searchQuery);
                setShowSuggestions(false);
                void navigate(`/search?q=${encodeURIComponent(searchQuery)}`, {
                    state: { query: searchQuery },
                });
            }
        },
        [navigate, saveRecentSearch]
    );

    const closeAndNavigate = useCallback(
        (link: string) => {
            inputRef.current?.blur();
            setShowSuggestions(false);
            setHighlightedIndex(-1);
            setQuery('');
            if (inputRef.current) {
                inputRef.current.value = '';
            }
            if (link) {
                void navigate(link);
            }
        },
        [navigate]
    );

    const handleClose = useCallback(() => {
        // If focus is already on the input, .focus() is a no-op and onFocus never fires,
        // so the flag would never be cleared. Only arm it when focus is moving to the input.
        if (document.activeElement !== inputRef.current) {
            suppressReopenRef.current = true;
        }
        setShowSuggestions(false);
        setHighlightedIndex(-1);
        inputRef.current?.focus();
    }, []);

    const handleClearInput = useCallback(() => {
        setQuery('');
        setHighlightedIndex(-1);
        if (inputRef.current) {
            inputRef.current.value = '';
            inputRef.current.focus();
        }
    }, []);

    useEffect(() => {
        shouldOpenPopover();
    }, [query, suggestions, shouldOpenPopover]);

    const handleContainerBlur = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
        // Close the panel only when focus leaves the whole search widget. Closing on the input's
        // own blur (the previous behaviour) unmounted the suggestions before a keyboard user could
        // Tab into them, making every suggestion unreachable by keyboard (WCAG 2.1.1).
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setShowSuggestions(false);
        }
    }, []);

    // Escape closes the panel; ArrowUp/Down moves phrase suggestion highlight; Enter selects.
    // Attached as a native keydown listener rather than a JSX handler because the wrapper is a
    // display:contents element with no interactive role.
    useEffect(() => {
        const node = containerRef.current;
        if (!node) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (document.activeElement !== inputRef.current) {
                    suppressReopenRef.current = true;
                }
                setShowSuggestions(false);
                setHighlightedIndex(-1);
                inputRef.current?.focus();
                return;
            }
            if (!showSuggestionsRef.current) return;
            const phrases = transformedSuggestionsRef.current?.phraseSuggestions ?? [];
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedIndex((prev) => Math.min(prev + 1, phrases.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex((prev) => Math.max(prev - 1, -1));
            } else if (e.key === 'Enter' && highlightedIndexRef.current >= 0) {
                const phrase = phrases[highlightedIndexRef.current];
                if (phrase) {
                    e.preventDefault();
                    closeAndNavigate(phrase.link);
                }
            }
        };
        node.addEventListener('keydown', onKeyDown);
        return () => node.removeEventListener('keydown', onKeyDown);
    }, [closeAndNavigate]);

    const overlayData = transformedSuggestions && {
        phraseSuggestions: transformedSuggestions.phraseSuggestions,
        categorySuggestions: transformedSuggestions.categorySuggestions,
        productSuggestions: transformedSuggestions.productSuggestions,
        searchPhrase: transformedSuggestions.searchPhrase,
    };

    return (
        <UITarget targetId="sfcc.header.search.input">
            {/* display:contents keeps this focus-scope wrapper layout-neutral while letting the
                input and the suggestions dialog share one blur boundary. */}
            <div ref={containerRef} className="contents" onBlur={handleContainerBlur}>
                {/* Dark backdrop — behind the header (z-30 < header z-50) */}
                {showSuggestions && (
                    <div className="fixed inset-0 z-30 bg-black/50" aria-hidden="true" onMouseDown={handleClose} />
                )}

                <form onSubmit={handleSubmit} className="relative z-10">
                    <div className="relative">
                        <label htmlFor={searchInputId} className="sr-only">
                            {t('searchPlaceholder')}
                        </label>
                        {/* oxlint-disable jsx-a11y/role-has-required-aria-props -- combobox exposes aria-expanded/aria-autocomplete/aria-haspopup; eslint-plugin-jsx-a11y (ARIA 1.1 via aria-query) does not require aria-controls, so this is stricter than the ESLint baseline */}
                        <Input
                            ref={inputRef}
                            id={searchInputId}
                            type="text"
                            placeholder={t('searchPlaceholder')}
                            className={cn(
                                'w-full pl-10 focus-visible:border-header-foreground focus-visible:ring-1 focus-visible:ring-header-foreground',
                                query.length > 0 && 'pr-9'
                            )}
                            onChange={handleInputChange}
                            onFocus={handleFocus}
                            aria-autocomplete="list"
                            aria-expanded={showSuggestions}
                            aria-haspopup="dialog"
                            role="combobox"
                            data-testid="header-search"
                        />
                        {/* oxlint-enable jsx-a11y/role-has-required-aria-props */}
                        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2" />
                        {query.length > 0 && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                // mouseDown fires before blur so the clear action wins the race
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleClearInput();
                                }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-header-foreground/60 hover:text-header-foreground transition-colors">
                                <X className="size-4" />
                            </button>
                        )}
                    </div>
                </form>

                {/* Overlay panel — Suspense subtree deferred until first focus to avoid loading
                    the bundle before any user interaction (lazy-load pattern from CLAUDE.md). */}
                {hasEverFocused && (
                    <Suspense fallback={null}>
                        {showSuggestions && (
                            <div
                                className="fixed left-0 right-0 z-40 overflow-y-auto"
                                style={{
                                    top: 'var(--header-height)',
                                    maxHeight: 'min(70vh, calc(100dvh - var(--header-height)))',
                                }}>
                                <LazySearchOverlay
                                    query={query}
                                    isLoading={isLoading}
                                    suggestions={overlayData}
                                    onClose={handleClose}
                                    onNavigate={closeAndNavigate}
                                    highlightedIndex={highlightedIndex}
                                    onHighlightChange={setHighlightedIndex}
                                />
                            </div>
                        )}
                    </Suspense>
                )}
            </div>
        </UITarget>
    );
}
