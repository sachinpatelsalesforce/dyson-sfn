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
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { Link } from '@/components/link';
import { useCompare, COMPARE_MAX, getTileImage, subscribeRegistry, getRegistryEpoch } from '@/lib/compare';
import { Button } from '@/components/ui/button';
import { DynamicImage } from '@/components/dynamic-image';

export default function CompareTray() {
    const { t } = useTranslation('common');
    const { products, remove, clear } = useCompare();
    // Re-render whenever tiles register new image URLs into the registry
    const epoch = useSyncExternalStore(subscribeRegistry, getRegistryEpoch);
    void epoch; // subscribed to trigger re-renders when registry updates
    const visible = products.length >= 2;
    const pids = products.map((p) => p.id).join(',');
    const prices = products.map((p) => p.price ?? '').join(',');

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    role="region"
                    aria-label={t('compare.trayLabel', 'Product comparison tray')}
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                    className="fixed bottom-0 inset-x-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm shadow-2xl">
                    <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
                        {/* Product slots */}
                        <div className="flex flex-1 items-center gap-3">
                            {Array.from({ length: COMPARE_MAX }, (_, i) => {
                                const product = products[i];
                                return (
                                    <div
                                        key={i}
                                        className={[
                                            'relative flex h-20 w-20 shrink-0 items-center justify-center rounded-ui border',
                                            product
                                                ? 'border-foreground/20 bg-muted'
                                                : 'border-dashed border-muted-foreground/30',
                                        ].join(' ')}>
                                        {product ? (
                                            <>
                                                {(product.imageUrl ?? getTileImage(product.id)) ? (
                                                    <DynamicImage
                                                        src={product.imageUrl ?? getTileImage(product.id) ?? ''}
                                                        alt={product.name}
                                                        className="h-full w-full rounded-ui object-contain p-1"
                                                        widths={[80]}
                                                    />
                                                ) : (
                                                    <span className="text-[9px] text-center leading-tight px-1 text-muted-foreground line-clamp-3">
                                                        {product.name}
                                                    </span>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => remove(product.id)}
                                                    aria-label={t('compare.removeProduct', {
                                                        name: product.name,
                                                        defaultValue: `Remove ${product.name}`,
                                                    })}
                                                    className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-background hover:bg-foreground/80 transition-colors">
                                                    <X className="h-2.5 w-2.5" strokeWidth={3} />
                                                </button>
                                            </>
                                        ) : (
                                            <span className="text-[9px] text-muted-foreground/50">{i + 1}</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Count label */}
                        <p className="hidden shrink-0 text-sm text-muted-foreground sm:block">
                            {t('compare.count', {
                                count: products.length,
                                max: COMPARE_MAX,
                                defaultValue: `${products.length} of ${COMPARE_MAX}`,
                            })}
                        </p>

                        {/* Actions */}
                        <div className="flex shrink-0 items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clear}
                                className="text-muted-foreground hover:text-foreground">
                                {t('compare.clear', 'Clear')}
                            </Button>
                            <Button asChild size="sm">
                                <Link to={`/compare?pids=${pids}&prices=${prices}`}>
                                    {t('compare.compareNow', 'Compare now')}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
