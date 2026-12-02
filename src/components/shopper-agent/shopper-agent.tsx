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
/* oxlint-disable custom/color-linter -- Dyson agent panel: explicit colors required (dark theme, CSS token vars resolve dark) */
import { useState, useRef } from 'react';
import { X, ArrowUp, Sparkles, RotateCcw, ShoppingBag } from 'lucide-react';
import heroImage from '/images/dyson-hero-v12s.jpg';
import { cn } from '@/lib/utils';
import { Link } from '@/components/link';
import { useNavigate } from '@/hooks/use-navigate';
import { useRecognisedShopper } from '@/hooks/use-recognised-shopper';
import { useConversation } from './use-conversation';
import { MessageList } from './message-list';
import { QuickReplies } from './quick-replies';

export function ShopperAgent({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [inputValue, setInputValue] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const { firstName } = useRecognisedShopper();
    const { messages, chips, isTyping, cartCount, selectChip, showDetail, notifyCartAdded, submitText, reset } =
        useConversation(firstName);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!inputValue.trim()) return;
        submitText(inputValue);
        setInputValue('');
    }

    function handleReset() {
        reset();
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    return (
        <>
            {/* Backdrop — decorative overlay; keyboard users close via the Close button in the panel header */}
            <div
                aria-hidden="true"
                onClick={onClose}
                className={cn(
                    'fixed inset-0 z-[48] bg-black/20 backdrop-blur-[1px] transition-opacity duration-300',
                    isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                )}
            />

            {/* Panel */}
            <div
                className={cn(
                    'fixed right-0 top-0 z-50 flex h-screen w-[390px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out',
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                )}
                aria-modal="true"
                aria-label="Ask Dyson shopping assistant">
                {/* Header */}
                <div className="flex items-center justify-between bg-gradient-to-r from-[#6a0dad] to-[#9b30d9] px-4 py-3 shrink-0">
                    <div className="flex items-center gap-2">
                        <Sparkles className="size-4 text-white/60" />
                        <span className="text-sm font-bold tracking-[0.12em] text-white uppercase">Ask Dyson</span>
                        <span className="text-white/40 text-xs">✦</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleReset}
                            aria-label="Restart conversation"
                            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors">
                            <RotateCcw className="size-3" />
                            Restart
                        </button>
                        <button
                            onClick={onClose}
                            aria-label="Close chat"
                            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors">
                            <X className="size-3.5" />
                            Close chat
                        </button>
                    </div>
                </div>

                {/* Hero banner */}
                <div className="relative shrink-0 overflow-hidden bg-[#1a1a1a]" style={{ height: 90 }}>
                    <img
                        src={heroImage}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
                    />
                    <div className="relative z-10 flex h-full items-center px-4">
                        <p className="text-sm font-semibold leading-snug text-white">
                            Discover smarter solutions
                            <br />
                            for every home.
                        </p>
                    </div>
                </div>

                {/* Conversation */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
                    <MessageList
                        messages={messages}
                        isTyping={isTyping}
                        onDetail={showDetail}
                        onAddedToCart={notifyCartAdded}
                    />
                    {!isTyping && <QuickReplies chips={chips} onSelect={selectChip} />}
                </div>

                {/* Checkout bar — slides up when items are in the basket */}
                {cartCount > 0 && (
                    <div className="shrink-0 border-t border-gray-100 bg-white px-3 pt-3 pb-2 checkout-bar-enter">
                        <style>{`
                            @keyframes checkout-bar-in {
                                from { opacity: 0; transform: translateY(12px); }
                                to   { opacity: 1; transform: translateY(0); }
                            }
                            .checkout-bar-enter { animation: checkout-bar-in 0.3s ease-out both; }
                        `}</style>

                        {/* Basket summary */}
                        <div className="mb-2.5 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <ShoppingBag className="size-3.5 text-purple-700" />
                                <span className="text-xs font-semibold text-gray-800">
                                    {cartCount} item{cartCount !== 1 ? 's' : ''} in your basket
                                </span>
                            </div>
                            <Link
                                to="/cart"
                                className="text-[11px] font-medium text-purple-700 underline-offset-2 hover:underline">
                                View basket
                            </Link>
                        </div>

                        {/* Express checkout */}
                        <p className="mb-1.5 text-center text-[9px] font-semibold uppercase tracking-widest text-gray-400">
                            Express checkout
                        </p>
                        <div className="mb-2.5 flex gap-2">
                            {/* Apple Pay */}
                            <button
                                type="button"
                                onClick={() => void navigate('/checkout')}
                                aria-label="Pay with Apple Pay"
                                className="flex h-9 flex-1 items-center justify-center rounded-lg bg-black text-white transition-colors hover:bg-zinc-900 active:scale-95">
                                <svg viewBox="0 0 50 20" className="h-4 w-auto fill-white" aria-hidden="true">
                                    <path d="M9.3 4.1c-.5.6-1.3 1.1-2.1 1-.1-.8.3-1.7.8-2.2.5-.6 1.4-1.1 2.1-1.1.1.9-.2 1.7-.8 2.3zm.8 1.3c-1.2-.1-2.2.7-2.7.7-.5 0-1.3-.6-2.2-.6-1.1 0-2.2.7-2.7 1.7-1.2 2-.3 5 .8 6.6.6.8 1.2 1.7 2.1 1.7.8 0 1.1-.5 2.1-.5s1.2.5 2.1.5c.9 0 1.5-.9 2.1-1.7.6-.9.9-1.9.9-1.9s-1.7-.7-1.7-2.5c0-1.6 1.3-2.3 1.3-2.3s-.7-1.7-2.1-1.7z" />
                                    <text x="14" y="14" fontSize="8" fontWeight="600" fontFamily="system-ui">
                                        Pay
                                    </text>
                                </svg>
                            </button>

                            {/* PayPal */}
                            <button
                                type="button"
                                onClick={() => void navigate('/checkout')}
                                aria-label="Pay with PayPal"
                                className="flex h-9 flex-1 items-center justify-center rounded-lg bg-[#FFD140] transition-colors hover:bg-[#f0c430] active:scale-95">
                                <span className="text-[12px] font-extrabold tracking-tight text-[#003087]">
                                    Pay<span className="text-[#009cde]">Pal</span>
                                </span>
                            </button>

                            {/* Google Pay */}
                            <button
                                type="button"
                                onClick={() => void navigate('/checkout')}
                                aria-label="Pay with Google Pay"
                                className="flex h-9 flex-1 items-center justify-center rounded-lg border border-gray-200 bg-white transition-colors hover:bg-gray-50 active:scale-95">
                                <span className="text-[11px] font-semibold">
                                    <span className="text-[#4285F4]">G</span>
                                    <span className="text-gray-700"> Pay</span>
                                </span>
                            </button>
                        </div>

                        {/* Standard checkout CTA */}
                        <button
                            type="button"
                            onClick={() => void navigate('/checkout')}
                            className="w-full rounded-xl bg-gradient-to-r from-[#6a0dad] to-[#9b30d9] py-2.5 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98]">
                            Checkout →
                        </button>
                    </div>
                )}

                {/* Input bar */}
                <div className="shrink-0 border-t border-gray-200 px-3 py-3">
                    <form
                        onSubmit={handleSubmit}
                        className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="I'm looking for…"
                            className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                        />
                        <button
                            type="submit"
                            aria-label="Send"
                            disabled={!inputValue.trim()}
                            className="flex size-7 items-center justify-center rounded-full bg-gradient-to-r from-[#6a0dad] to-[#9b30d9] text-white transition-all hover:brightness-110 disabled:opacity-30">
                            <ArrowUp className="size-3.5" />
                        </button>
                    </form>
                    <p className="mt-2 text-center text-[10px] text-gray-400">
                        This assistant is here to help you shop. See our{' '}
                        <span className="underline cursor-pointer">privacy policy</span> for more information.
                    </p>
                </div>
            </div>
        </>
    );
}
