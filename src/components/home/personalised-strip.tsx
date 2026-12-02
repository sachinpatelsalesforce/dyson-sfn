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
/* oxlint-disable custom/color-linter -- personalised strip uses intentional purple accent */
import { Sparkles } from 'lucide-react';
import { Link } from '@/components/link';
import { ScrollReveal } from '@/components/motion/scroll-reveal';

const dysonImg = (sku: string) =>
    `https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/${sku}.png`;

const RECS = [
    { sku: '699290-01', name: 'Purifier Cool Formaldehyde PC1', price: '£449', tint: 'bg-[#182a26]' },
    { sku: '544903-01', name: 'Purifier Hot+Cool Formaldehyde PC2', price: '£549', tint: 'bg-[#1b1b2e]' },
    { sku: '630917-01', name: 'V12 Detect Slim Absolute', price: '£449', tint: 'bg-[#181c2a]' },
    { sku: '122614-01', name: 'Airwrap Multi-Styler', price: '£479', tint: 'bg-[#2a1a1a]' },
] as const;

export default function PersonalisedStrip({
    firstName,
    ownedProductIds,
}: {
    firstName: string;
    ownedProductIds: string[];
}) {
    const ownsSubmarineV12 = ownedProductIds.includes('485296-01');

    return (
        <section className="py-14 bg-background border-b border-border/40" aria-label={`For you, ${firstName}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <ScrollReveal>
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="size-4 text-purple-400" aria-hidden="true" />
                        <span className="text-xs uppercase tracking-[0.2em] text-purple-400 font-semibold">
                            Just for you
                        </span>
                    </div>
                </ScrollReveal>
                <ScrollReveal delay={0.05}>
                    <h2 className="display-heading text-2xl lg:text-3xl text-foreground mb-1">For you, {firstName}</h2>
                </ScrollReveal>
                {ownsSubmarineV12 ? (
                    <ScrollReveal delay={0.08}>
                        <p className="text-sm text-purple-400/80 mb-8">Pairs with your V12s Submarine</p>
                    </ScrollReveal>
                ) : (
                    <ScrollReveal delay={0.08}>
                        <p className="text-sm text-muted-foreground mb-8">Recommended for you</p>
                    </ScrollReveal>
                )}

                {/* Product grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {RECS.map((product, i) => (
                        <ScrollReveal key={product.sku} delay={i * 0.06}>
                            <Link
                                to={`/p/${product.sku}`}
                                className="group block rounded-2xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/50">
                                <div className={`relative flex h-44 items-center justify-center p-6 ${product.tint}`}>
                                    <img
                                        src={dysonImg(product.sku)}
                                        alt={product.name}
                                        className="w-full h-full object-contain opacity-90 transition-transform duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                </div>
                                <div className="bg-[#111111] px-4 py-3 border-t border-white/5">
                                    <p className="text-xs font-medium text-foreground leading-snug line-clamp-2 mb-1">
                                        {product.name}
                                    </p>
                                    <p className="text-sm font-semibold text-foreground tabular-nums">
                                        {product.price}
                                    </p>
                                </div>
                            </Link>
                        </ScrollReveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
