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
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useFetcher } from 'react-router';
import { SCRIPT, WELCOME_NODE_ID, ORDER_TRACKING_NODE_ID, matchKeywords } from './dyson-script';
import type { OrderStatusResult } from '@/routes/resource.order-status';

export type Message =
    | { role: 'agent'; text: string; productSkus?: string[] }
    | { role: 'user'; text: string }
    | { role: 'detail'; sku: string }
    | { role: 'cart-added'; productName: string }
    | { role: 'order-status'; data: OrderStatusResult };

function agentMessages(nodeId: string): Message[] {
    const node = SCRIPT[nodeId];
    if (!node) return [];
    return node.messages.map((text, i) => ({
        role: 'agent' as const,
        text,
        productSkus: i === node.messages.length - 1 ? node.productSkus : undefined,
    }));
}

const TYPING_DELAY_MS = 2200;

export function useConversation(firstName?: string | null) {
    const [messages, setMessages] = useState<Message[]>(() => {
        const base = agentMessages(WELCOME_NODE_ID);
        if (!firstName || !base.length) return base;
        const first = base[0];
        const personalised: Message =
            first.role === 'agent' ? { ...first, text: `Hi ${firstName}! ${first.text}` } : first;
        return [personalised, ...base.slice(1)];
    });
    const [currentNodeId, setCurrentNodeId] = useState(WELCOME_NODE_ID);
    const [isTyping, setIsTyping] = useState(false);
    const [visitedNodeIds, setVisitedNodeIds] = useState<Set<string>>(() => new Set([WELCOME_NODE_ID]));
    const checkoutHintShown = useRef(false);
    const orderFetcher = useFetcher<OrderStatusResult>();
    const orderLookupPending = useRef(false);

    // When order lookup completes, inject result message and return to welcome
    useEffect(() => {
        if (!orderLookupPending.current) return;
        if (orderFetcher.state !== 'idle') return;
        orderLookupPending.current = false;
        const data = orderFetcher.data;
        if (!data) return;
        setIsTyping(false);
        setMessages((prev) => [...prev, { role: 'order-status', data }]);
        if (data.ok) {
            setMessages((prev) => [
                ...prev,
                { role: 'agent', text: 'Is there anything else I can help you with?' },
            ]);
        }
        setCurrentNodeId(WELCOME_NODE_ID);
    }, [orderFetcher.state, orderFetcher.data]);

    const currentNode = SCRIPT[currentNodeId];

    // Filter out chips that lead to already-visited nodes (keep "Start over" / welcome always)
    const chips = useMemo(
        () =>
            (currentNode?.chips ?? []).filter(
                (chip) => chip.nextId === WELCOME_NODE_ID || !visitedNodeIds.has(chip.nextId)
            ),
        [currentNode, visitedNodeIds]
    );

    const cartCount = useMemo(() => messages.filter((m) => m.role === 'cart-added').length, [messages]);

    const selectChip = useCallback((label: string, nextId: string) => {
        const nextNode = SCRIPT[nextId];
        if (!nextNode) return;
        setMessages((prev) => [...prev, { role: 'user', text: label }]);
        setIsTyping(true);
        setTimeout(() => {
            setMessages((prev) => [...prev, ...agentMessages(nextId)]);
            setCurrentNodeId(nextId);
            setVisitedNodeIds((prev) => new Set([...prev, nextId]));
            setIsTyping(false);
        }, TYPING_DELAY_MS);
    }, []);

    const showDetail = useCallback((sku: string) => {
        setMessages((prev) => [...prev, { role: 'detail', sku }]);
    }, []);

    const notifyCartAdded = useCallback((productName: string) => {
        setMessages((prev) => [...prev, { role: 'cart-added', productName }]);
        if (!checkoutHintShown.current) {
            checkoutHintShown.current = true;
            setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        role: 'agent' as const,
                        text: "Great choice! When you're ready, use the checkout options below — including express checkout with Apple Pay, PayPal, or Google Pay.",
                    },
                ]);
            }, 700);
        }
    }, []);

    const submitText = useCallback(
        (text: string) => {
            const trimmed = text.trim();
            if (!trimmed) return;
            setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);

            // If we're waiting for an order number, treat input as the order number
            if (currentNodeId === ORDER_TRACKING_NODE_ID) {
                const orderNo = trimmed.replace(/^#/, '');
                setIsTyping(true);
                orderLookupPending.current = true;
                orderFetcher.load(`/resource/order-status?orderNo=${encodeURIComponent(orderNo)}`);
                return;
            }

            setIsTyping(true);
            const matchedId = matchKeywords(trimmed);
            setTimeout(() => {
                if (matchedId) {
                    setMessages((prev) => [...prev, ...agentMessages(matchedId)]);
                    setCurrentNodeId(matchedId);
                    setVisitedNodeIds((prev) => new Set([...prev, matchedId]));
                } else {
                    setMessages((prev) => [
                        ...prev,
                        {
                            role: 'agent',
                            text: "I'm not sure about that — here's what I can help you with:",
                            productSkus: undefined,
                        },
                        ...agentMessages(WELCOME_NODE_ID),
                    ]);
                    setCurrentNodeId(WELCOME_NODE_ID);
                }
                setIsTyping(false);
            }, TYPING_DELAY_MS);
        },
        [currentNodeId, orderFetcher]
    );

    const reset = useCallback(() => {
        setMessages(agentMessages(WELCOME_NODE_ID));
        setCurrentNodeId(WELCOME_NODE_ID);
        setIsTyping(false);
        setVisitedNodeIds(new Set([WELCOME_NODE_ID]));
        checkoutHintShown.current = false;
    }, []);

    return { messages, chips, isTyping, cartCount, selectChip, showDetail, notifyCartAdded, submitText, reset };
}
