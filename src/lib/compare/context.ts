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
import { createContext, useContext } from 'react';

export const COMPARE_MAX = 4;

export interface CompareProduct {
    id: string;
    name: string;
    imageUrl?: string;
    price?: number;
    currency?: string;
}

export interface CompareContextValue {
    products: CompareProduct[];
    isSelected: (id: string) => boolean;
    toggle: (product: CompareProduct) => void;
    remove: (id: string) => void;
    clear: () => void;
    /** Patch fields on an already-selected product (e.g. backfill imageUrl). */
    update: (id: string, patch: Partial<CompareProduct>) => void;
    isFull: boolean;
}

export const CompareContext = createContext<CompareContextValue | null>(null);

export function useCompare(): CompareContextValue {
    const ctx = useContext(CompareContext);
    if (!ctx) throw new Error('useCompare must be used within CompareProvider');
    return ctx;
}
