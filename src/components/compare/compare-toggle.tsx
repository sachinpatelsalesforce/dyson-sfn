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
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useCompare, type CompareProduct } from '@/lib/compare';

interface CompareToggleProps {
    product: CompareProduct;
    className?: string;
}

export function CompareToggle({ product, className }: CompareToggleProps) {
    const { t } = useTranslation('common');
    const { isSelected, toggle, isFull } = useCompare();
    const selected = isSelected(product.id);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            e.stopPropagation();
            toggle(product);
        },
        [product, toggle]
    );

    const disabled = !selected && isFull;

    const stopBubble = useCallback((e: React.SyntheticEvent) => e.stopPropagation(), []);

    return (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div
            className={cn('flex items-center gap-1.5 select-none', disabled && 'opacity-40', className)}
            onClick={stopBubble}>
            <input
                id={`compare-${product.id}`}
                type="checkbox"
                checked={selected}
                disabled={disabled}
                onChange={handleChange}
                aria-label={t('compare.toggleLabel', { name: product.name, defaultValue: `Compare ${product.name}` })}
                className="w-3.5 h-3.5 rounded accent-foreground cursor-pointer disabled:cursor-not-allowed"
            />
            <label
                htmlFor={`compare-${product.id}`}
                className="text-[11px] text-muted-foreground leading-none whitespace-nowrap cursor-pointer">
                {t('compare.label', 'Compare')}
            </label>
        </div>
    );
}
