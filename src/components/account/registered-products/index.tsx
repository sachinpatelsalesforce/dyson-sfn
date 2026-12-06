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
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getProducts } from '@/components/shopper-agent/dyson-catalog';
import { CheckCircle2, ChevronRight } from 'lucide-react';

/** Product IDs to show when `c_ownedProducts` is empty on the demo account */
const DEMO_FALLBACK_IDS = ['637722-01', '122614-01', '544837-01', '683291-01'];

interface RegisteredProductsProps {
    ownedProductIds: string[];
}

function ProductCard({ productId }: { productId: string }): ReactElement | null {
    const [product] = getProducts([productId]);
    if (!product) return null;

    return (
        <Link
            to={`/p/${productId}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-purple-500/50 transition-colors">
            {/* Image */}
            <div className="relative flex items-center justify-center bg-muted/40 aspect-square p-4">
                <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                />
                <Badge className="absolute top-2 left-2 bg-purple-600/90 text-white border-0 text-[10px] font-semibold gap-1 py-0.5">
                    <CheckCircle2 className="size-2.5" aria-hidden />
                    Registered
                </Badge>
            </div>

            {/* Info */}
            <div className="flex flex-1 items-center justify-between gap-2 px-3 py-2.5">
                <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">{product.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{product.category}</p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" aria-hidden />
            </div>
        </Link>
    );
}

export function RegisteredProducts({ ownedProductIds }: RegisteredProductsProps): ReactElement {
    const ids = ownedProductIds.length > 0 ? ownedProductIds : DEMO_FALLBACK_IDS;
    const knownIds = ids.filter((id) => getProducts([id])[0] !== undefined);

    if (knownIds.length === 0) return <></>;

    return (
        <Card className="py-0">
            <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground tracking-tight">My Dyson Products</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">
                            Your registered machines and owner benefits
                        </p>
                    </div>
                    <Badge className="bg-purple-600/10 text-purple-600 border-purple-500/30 font-semibold text-xs">
                        ✦ Dyson Owner
                    </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {knownIds.map((id) => (
                        <ProductCard key={id} productId={id} />
                    ))}
                </div>

                <p className="text-xs text-muted-foreground">
                    As a registered owner you get early access to new launches, member pricing, and priority support.
                </p>
            </CardContent>
        </Card>
    );
}
