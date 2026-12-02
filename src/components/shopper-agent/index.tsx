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
import { lazy, Suspense, useState } from 'react';
import robotImage from '@/assets/ask-dyson-robot.png';

const ShopperAgentPanel = lazy(() => import('./shopper-agent').then((m) => ({ default: m.ShopperAgent })));

export function ShopperAgent() {
    const [isOpen, setIsOpen] = useState(false);
    const [panelLoaded, setPanelLoaded] = useState(false);

    function handleOpen() {
        setPanelLoaded(true);
        setIsOpen(true);
    }

    return (
        <>
            <style>{`
                @keyframes ask-dyson-pulse {
                    0%, 100% {
                        transform: scale(1);
                        filter: brightness(1) drop-shadow(0 0 10px rgba(224,0,94,0.5));
                    }
                    50% {
                        transform: scale(1.06);
                        filter: brightness(1.1) drop-shadow(0 0 22px rgba(224,0,94,0.85)) drop-shadow(0 0 40px rgba(255,255,255,0.15));
                    }
                }
                .ask-dyson-btn { animation: ask-dyson-pulse 2.8s ease-in-out infinite; }
                .ask-dyson-btn:hover {
                    animation: none;
                    transform: scale(1.1);
                    filter: brightness(1.2) drop-shadow(0 0 28px rgba(224,0,94,1)) drop-shadow(0 0 50px rgba(255,255,255,0.2));
                }
            `}</style>

            {/* Persistent trigger button — always in DOM, never unmounted */}
            <button
                onClick={handleOpen}
                aria-label="Ask Dyson"
                className="ask-dyson-btn fixed bottom-6 right-6 z-[45] cursor-pointer border-0 bg-transparent p-0">
                <img src={robotImage} alt="" width={140} height={140} style={{ display: 'block' }} />
            </button>

            {/* Panel — lazy-mounted after first open, stays mounted, panel controls its own open/closed state */}
            {panelLoaded && (
                <Suspense fallback={null}>
                    <ShopperAgentPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
                </Suspense>
            )}
        </>
    );
}
