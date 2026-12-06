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
import type { ReactElement } from 'react';
import { Link } from '@/components/link';
import { Button } from '@/components/ui/button';
import { Lock, ArrowRight } from 'lucide-react';
import v17Image from '/images/dyson-v17-piston.png?url';

interface EarlyAccessBannerProps {
    firstName: string;
}

const LAUNCH_PRODUCT = {
    id: '499087-01',
    name: 'Dyson V17 Piston Animal Submarine™',
    tagline: "The next generation of cordless cleaning — more power, smarter sensing.",
    launchDate: 'Owner early access — 48 hours before public launch',
    image: v17Image,
};

export default function EarlyAccessBanner({ firstName }: EarlyAccessBannerProps): ReactElement {
    return (
        <section className="relative overflow-hidden bg-[#0f0f12]">
            {/* subtle purple glow top-right */}
            <div
                aria-hidden
                className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full blur-3xl opacity-20"
                style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
            />

            <div className="section-container relative z-10 flex flex-col md:flex-row items-center gap-6 py-8">
                {/* Text side */}
                <div className="flex-1 space-y-4">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-500/10 px-3 py-1">
                        <Lock className="size-3 text-purple-400" aria-hidden />
                        <span className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                            Owner Early Access
                        </span>
                    </div>

                    {/* Headline */}
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-purple-300">
                            For you, {firstName} —
                        </p>
                        <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight">
                            {LAUNCH_PRODUCT.name}
                        </h2>
                        <p className="text-base text-gray-400 max-w-md">{LAUNCH_PRODUCT.tagline}</p>
                    </div>

                    {/* Launch info */}
                    <div className="flex items-center gap-2 text-xs text-purple-300/80">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                        {LAUNCH_PRODUCT.launchDate}
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Button
                            asChild
                            size="lg"
                            className="bg-purple-600 hover:bg-purple-700 text-white border-0 gap-2">
                            <Link to={`/p/${LAUNCH_PRODUCT.id}`}>
                                Shop Now
                                <ArrowRight className="size-4" aria-hidden />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="ghost"
                            size="lg"
                            className="text-gray-300 hover:text-white hover:bg-white/10">
                            <Link to={`/p/${LAUNCH_PRODUCT.id}`}>See what's new</Link>
                        </Button>
                    </div>
                </div>

                {/* Product image */}
                <div className="relative flex-shrink-0 flex items-center justify-center w-full md:w-[520px] md:h-96 overflow-hidden rounded-lg">
                    <img
                        src={LAUNCH_PRODUCT.image}
                        alt={LAUNCH_PRODUCT.name}
                        className="relative z-10 h-full w-full object-cover drop-shadow-2xl"
                        loading="lazy"
                    />
                </div>
            </div>
        </section>
    );
}
