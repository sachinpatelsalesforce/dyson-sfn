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
import type { Route } from './+types/_app.compare';
import { Link } from '@/components/link';
import { useTranslation } from 'react-i18next';
import { fetchProductsByIds } from '@/lib/api/products.server';
import type { ShopperProducts } from '@/scapi';
import { DynamicImage } from '@/components/dynamic-image';
import { Button } from '@/components/ui/button';
import { useSite } from '@salesforce/storefront-next-runtime/site-context';
import { createProductUrlFromAttributes } from '@/lib/product/product-utils';
import { SeoMeta } from '@/components/seo-meta';
import { formatCurrency } from '@/lib/currency';

type Product = ShopperProducts.schemas['Product'];

export type ComparePageData = {
    products: Product[];
};

export async function loader({ request, context }: Route.LoaderArgs): Promise<ComparePageData> {
    const url = new URL(request.url);
    const pidsParam = url.searchParams.get('pids') ?? '';
    const ids = pidsParam
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
        .slice(0, 4);

    if (ids.length === 0) {
        return { products: [] };
    }

    // Prices carried from the PLP search hit as a fallback when SCAPI getProducts omits them
    const pricesParam = url.searchParams.get('prices') ?? '';
    const urlPrices = pricesParam.split(',').map((v) => {
        const n = parseFloat(v);
        return Number.isFinite(n) ? n : null;
    });

    const products = await fetchProductsByIds(context, ids, {
        expand: ['images', 'prices', 'variations', 'availability', 'promotions', 'options', 'primary_category'],
    });

    // Merge URL-carried prices as fallback: if SCAPI returned null for a product's price,
    // use the price from the search hit (passed via query param by the compare tray).
    const merged = products.map((p, i) => {
        if (p.price != null) return p;
        const fallback = urlPrices[i] ?? null;
        return fallback != null ? { ...p, price: fallback } : p;
    });

    return { products: merged };
}

/** Strip HTML tags from SFCC rich-text fields (shortDescription/longDescription). */
function stripHtml(html: string): string {
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/** Best available product image — prefers 'large' view type. */
function getProductImage(p: Product) {
    return p.imageGroups?.find((g) => g.viewType === 'large')?.images?.[0] ?? p.imageGroups?.[0]?.images?.[0];
}

/** Collect all variation attribute names present across the product set. */
function collectVariationAttributes(products: Product[]): string[] {
    const seen = new Set<string>();
    for (const p of products) {
        for (const va of p.variationAttributes ?? []) {
            if (va.name) seen.add(va.name);
        }
    }
    return Array.from(seen);
}

/** Row definition for the comparison table. */
interface CompareRow {
    key: string;
    label: string;
    render: (p: Product, currency: string) => React.ReactNode;
    stripe?: boolean;
}

function Cell({ children }: { children: React.ReactNode }) {
    return <td className="border-b border-border px-5 py-4 align-top text-sm">{children}</td>;
}

function HeaderCell({ label, colWidth }: { label: string; colWidth: string }) {
    return (
        <th
            className="border-b border-border px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            style={{ width: colWidth }}>
            {label}
        </th>
    );
}

export default function ComparePage({ loaderData }: { loaderData: ComparePageData }) {
    const { t, i18n } = useTranslation('common');
    const { currency } = useSite();
    const { products } = loaderData;

    if (products.length === 0) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
                <SeoMeta title={t('compare.pageTitle', 'Compare Products')} />
                <h1 className="mb-4 text-2xl font-semibold">{t('compare.emptyHeading', 'Nothing to compare')}</h1>
                <p className="mb-8 text-muted-foreground">
                    {t('compare.emptyBody', 'Select products from any category page to compare them here.')}
                </p>
                <Button asChild variant="outline">
                    <Link to="/">{t('compare.continueShopping', 'Continue shopping')}</Link>
                </Button>
            </div>
        );
    }

    const resolvedCurrency = currency ?? 'GBP';
    const locale = i18n.language;
    const variationAttributes = collectVariationAttributes(products);

    // Build dynamic rows
    const rows: CompareRow[] = [
        {
            key: 'price',
            label: t('compare.price', 'Price'),
            stripe: true,
            render: (p) => {
                const price = p.price ?? p.priceMax;
                if (!price) return <span className="text-muted-foreground">—</span>;
                const isMaster = !!p.type?.master;
                const hasRange = p.priceMax && p.priceMax !== p.price;
                return (
                    <div>
                        <span className="text-base font-semibold">
                            {isMaster || hasRange ? `${t('compare.priceFrom', 'From')} ` : ''}
                            {formatCurrency(price, locale, resolvedCurrency)}
                        </span>
                        {hasRange && p.priceMax && (
                            <span className="ml-1 text-sm text-muted-foreground">
                                {` – ${formatCurrency(p.priceMax, locale, resolvedCurrency)}`}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'availability',
            label: t('compare.availability', 'Availability'),
            render: (p) => {
                const orderable = p.inventory?.orderable;
                if (orderable === true)
                    return (
                        <span className="text-active-foreground font-medium">{t('compare.inStock', 'In stock')}</span>
                    );
                if (orderable === false)
                    return <span className="text-muted-foreground">{t('compare.outOfStock', 'Out of stock')}</span>;
                return <span className="text-muted-foreground">—</span>;
            },
        },
        {
            key: 'description',
            label: t('compare.description', 'Description'),
            stripe: true,
            render: (p) => {
                if (!p.shortDescription && !p.longDescription) {
                    return <span className="text-muted-foreground">—</span>;
                }
                return (
                    <div className="space-y-2">
                        {p.shortDescription && <p className="font-medium leading-snug text-sm">{p.shortDescription}</p>}
                        {p.longDescription && (
                            <p className="leading-relaxed text-muted-foreground text-xs">
                                {stripHtml(p.longDescription)}
                            </p>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'sku',
            label: t('compare.sku', 'SKU'),
            render: (p) => <span className="font-mono text-xs text-muted-foreground">{p.id ?? '—'}</span>,
        },
        // Variation attributes (color, size, etc.)
        ...variationAttributes.map((attrName, i) => ({
            key: `va-${attrName}`,
            label: attrName,
            stripe: i % 2 === 0,
            render: (p: Product) => {
                const va = p.variationAttributes?.find((v) => v.name === attrName);
                const values = va?.values
                    ?.map((v) => v.name)
                    .filter(Boolean)
                    .join(', ');
                return values ? <span>{values}</span> : <span className="text-muted-foreground">—</span>;
            },
        })),
        {
            key: 'options',
            label: t('compare.options', 'Options'),
            stripe: variationAttributes.length % 2 === 0,
            render: (p) => {
                const opts = p.options
                    ?.map((o) => o.name)
                    .filter(Boolean)
                    .join(', ');
                return opts ? <span>{opts}</span> : <span className="text-muted-foreground">—</span>;
            },
        },
    ];

    const colWidth = `${Math.floor(85 / products.length)}%`;

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <SeoMeta title={t('compare.pageTitle', 'Compare Products')} />

            {/* Page header */}
            <div className="mb-8 flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">{t('compare.heading', 'Product comparison')}</h1>
                <Button variant="outline" size="sm" onClick={() => history.back()} type="button">
                    {t('compare.back', '← Back')}
                </Button>
            </div>

            {/* Comparison table */}
            <div className="overflow-x-auto rounded-ui border border-border">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        {/* Attribute label column + product image columns */}
                        <tr className="bg-muted/40">
                            <HeaderCell label={t('compare.attribute', 'Attribute')} colWidth="15%" />
                            {products.map((p) => {
                                const img = getProductImage(p);
                                const productUrl = createProductUrlFromAttributes(p.id ?? '', null, 'color', null);
                                return (
                                    <th
                                        key={p.id}
                                        className="border-b border-border px-5 py-5 text-left font-medium"
                                        style={{ width: colWidth }}>
                                        <Link to={productUrl} className="group block">
                                            <div className="mb-4 aspect-square w-full max-w-[180px] overflow-hidden rounded-ui bg-muted">
                                                {img?.link ? (
                                                    <DynamicImage
                                                        src={img.link}
                                                        alt={img.alt ?? p.name ?? ''}
                                                        widths={['180px']}
                                                        className="h-full w-full"
                                                        imageProps={{
                                                            className: 'h-full w-full object-contain p-3',
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="h-full w-full bg-muted" />
                                                )}
                                            </div>
                                            <span className="line-clamp-3 text-sm font-semibold leading-snug group-hover:underline">
                                                {p.name}
                                            </span>
                                        </Link>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.key} className={row.stripe ? 'bg-muted/20' : ''}>
                                <td className="border-b border-border px-5 py-4 align-top text-xs font-semibold uppercase tracking-wider text-muted-foreground capitalize">
                                    {row.label}
                                </td>
                                {products.map((p) => (
                                    <Cell key={p.id}>{row.render(p, resolvedCurrency)}</Cell>
                                ))}
                            </tr>
                        ))}

                        {/* CTA row */}
                        <tr>
                            <td className="px-5 py-5" />
                            {products.map((p) => {
                                const productUrl = createProductUrlFromAttributes(p.id ?? '', null, 'color', null);
                                return (
                                    <td key={p.id} className="px-5 py-5">
                                        <Button asChild size="sm" className="w-full max-w-[180px]">
                                            <Link to={productUrl}>{t('compare.viewProduct', 'View product')}</Link>
                                        </Button>
                                    </td>
                                );
                            })}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
