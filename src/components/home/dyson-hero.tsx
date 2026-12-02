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
import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/components/link';
import { ScrollReveal } from '@/components/motion/scroll-reveal';

export default function DysonHero() {
    const { t } = useTranslation('home');
    const shouldReduceMotion = useReducedMotion();
    const sectionRef = useRef<HTMLElement>(null);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end start'],
    });

    const videoScale = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [1, 1] : [1, 1.06]);

    return (
        <section
            ref={sectionRef}
            aria-label={t('hero.dyson.ariaLabel', 'Hero')}
            className="relative min-h-[100svh] overflow-hidden bg-black">
            {/* Full-bleed video */}
            <motion.div className="absolute inset-0" style={{ scale: videoScale }}>
                <video
                    src="/resource/hero-video"
                    className="w-full h-full object-cover object-center"
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                />
            </motion.div>

            {/* Thin bottom-fade so text is always legible */}
            <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 45%)' }}
                aria-hidden="true"
            />

            {/* Text block — bottom-left, Agility style */}
            <div className="relative z-10 flex items-end min-h-[100svh] pb-48 md:pb-56">
                <div className="section-container w-full">
                    <ScrollReveal direction="none" delay={0.1}>
                        <p className="text-[0.65rem] uppercase tracking-[0.25em] text-white/50 mb-3">
                            {t('hero.dyson.eyebrow', 'New arrival')}
                        </p>
                    </ScrollReveal>
                    <ScrollReveal direction="up" delay={0.2}>
                        <h1
                            className="display-heading leading-none mb-6 text-white"
                            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}>
                            {t('hero.dyson.heading', 'Engineered to clean deeper.')}
                        </h1>
                    </ScrollReveal>
                    <ScrollReveal direction="up" delay={0.3}>
                        <Link
                            to="/p/485296-01"
                            className="inline-flex items-center gap-2 border border-white text-white text-[0.7rem] uppercase tracking-[0.15em] px-5 py-2.5 hover:bg-white hover:text-black transition-colors">
                            {t('hero.dyson.ctaPrimary', 'Shop now')} →
                        </Link>
                    </ScrollReveal>
                </div>
            </div>
        </section>
    );
}
