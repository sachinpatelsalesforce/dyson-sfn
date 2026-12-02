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
/* oxlint-disable custom/color-linter, react/no-array-index-key -- Dyson agent panel: explicit colors required (dark theme); messages are append-only so index keys are stable */
import { useEffect, useRef } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { Link } from '@/components/link';
import type { Message } from './use-conversation';
import { ProductCarousel } from './product-carousel';
import { ProductDetailCard } from './product-detail-card';

type Props = {
    messages: Message[];
    isTyping: boolean;
    onDetail: (sku: string) => void;
    onAddedToCart: (productName: string) => void;
};

const STYLES = `
    @keyframes msg-from-right {
        from { opacity: 0; transform: translateX(14px) scale(0.97); }
        to   { opacity: 1; transform: translateX(0) scale(1); }
    }
    @keyframes msg-from-left {
        from { opacity: 0; transform: translateX(-10px) scale(0.97); }
        to   { opacity: 1; transform: translateX(0) scale(1); }
    }
    @keyframes msg-fade-up {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes dot-bounce {
        0%, 60%, 100% { transform: translateY(0); opacity: 0.35; }
        30%            { transform: translateY(-5px); opacity: 1; }
    }
    .msg-user    { animation: msg-from-right 0.22s cubic-bezier(0.34,1.4,0.64,1) both; }
    .msg-agent   { animation: msg-from-left  0.22s cubic-bezier(0.34,1.4,0.64,1) both; }
    .msg-card    { animation: msg-fade-up 0.25s ease-out both; animation-delay: 60ms; }
    .msg-carousel{ animation: msg-fade-up 0.3s ease-out both; animation-delay: 80ms; }
    .dot-bounce-1{ animation: dot-bounce 1.2s ease-in-out infinite; }
    .dot-bounce-2{ animation: dot-bounce 1.2s ease-in-out infinite; animation-delay: 180ms; }
    .dot-bounce-3{ animation: dot-bounce 1.2s ease-in-out infinite; animation-delay: 360ms; }
`;

export function MessageList({ messages, isTyping, onDetail, onAddedToCart }: Props) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length, isTyping]);

    return (
        <>
            <style>{STYLES}</style>
            <div className="flex flex-col gap-3">
                {messages.map((msg, i) => {
                    if (msg.role === 'detail') {
                        return (
                            <div key={i} className="msg-card">
                                <ProductDetailCard sku={msg.sku} onAddedToCart={onAddedToCart} />
                            </div>
                        );
                    }

                    if (msg.role === 'cart-added') {
                        return (
                            <div
                                key={i}
                                className="msg-card flex items-center gap-2.5 rounded-xl border border-green-200 bg-green-50 px-3 py-2.5">
                                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-green-100">
                                    <Check className="size-3.5 text-green-600" />
                                </div>
                                <p className="flex-1 text-xs text-green-800">
                                    <span className="font-semibold">{msg.productName}</span> added to your basket
                                </p>
                                <Link
                                    to="/cart"
                                    className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-green-700 underline-offset-2 hover:underline">
                                    <ShoppingCart className="size-3" />
                                    View basket
                                </Link>
                            </div>
                        );
                    }

                    return (
                        <div key={i}>
                            <div className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                                {msg.role === 'agent' ? (
                                    <div className="msg-agent max-w-[85%] rounded-2xl rounded-tl-sm bg-gray-100 px-3.5 py-2.5 text-sm leading-relaxed text-gray-900 whitespace-pre-line">
                                        {msg.text}
                                    </div>
                                ) : (
                                    <div className="msg-user max-w-[75%] rounded-2xl rounded-tr-sm bg-[#1a1a1a] px-3.5 py-2.5 text-sm leading-relaxed text-white">
                                        {msg.text}
                                    </div>
                                )}
                            </div>
                            {msg.role === 'agent' && msg.productSkus && msg.productSkus.length > 0 && (
                                <div className="msg-carousel">
                                    <ProductCarousel
                                        skus={msg.productSkus}
                                        onDetail={onDetail}
                                        onAddedToCart={onAddedToCart}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
                {isTyping && (
                    <div className="msg-agent flex items-center gap-1.5 w-fit rounded-2xl rounded-tl-sm bg-gray-100 px-4 py-3">
                        <span className="dot-bounce-1 inline-block size-2 rounded-full bg-gray-400" />
                        <span className="dot-bounce-2 inline-block size-2 rounded-full bg-gray-400" />
                        <span className="dot-bounce-3 inline-block size-2 rounded-full bg-gray-400" />
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </>
    );
}
