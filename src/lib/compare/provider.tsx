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
import { useState, useCallback, type ReactNode } from 'react';
import { CompareContext, COMPARE_MAX, type CompareProduct } from './context';

export function CompareProvider({ children }: { children: ReactNode }) {
    const [products, setProducts] = useState<CompareProduct[]>([]);

    const isSelected = useCallback((id: string) => products.some((p) => p.id === id), [products]);

    const toggle = useCallback((product: CompareProduct) => {
        setProducts((prev) => {
            const idx = prev.findIndex((p) => p.id === product.id);
            if (idx !== -1) return prev.filter((p) => p.id !== product.id);
            if (prev.length >= COMPARE_MAX) return prev;
            return [...prev, product];
        });
    }, []);

    const remove = useCallback((id: string) => {
        setProducts((prev) => prev.filter((p) => p.id !== id));
    }, []);

    const clear = useCallback(() => setProducts([]), []);

    const update = useCallback((id: string, patch: Partial<CompareProduct>) => {
        setProducts((prev) => {
            const idx = prev.findIndex((p) => p.id === id);
            if (idx === -1) return prev;
            const existing = prev[idx];
            const hasChanges = (Object.keys(patch) as (keyof CompareProduct)[]).some((k) => existing[k] !== patch[k]);
            if (!hasChanges) return prev;
            const updated = [...prev];
            updated[idx] = { ...existing, ...patch };
            return updated;
        });
    }, []);

    return (
        <CompareContext.Provider
            value={{ products, isSelected, toggle, remove, clear, update, isFull: products.length >= COMPARE_MAX }}>
            {children}
        </CompareContext.Provider>
    );
}
