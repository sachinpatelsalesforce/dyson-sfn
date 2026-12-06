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
import type { Route } from './+types/resource.order-status';
import { createApiClients } from '@/lib/api-clients.server';
import { resolveOrderStatus } from '@/lib/order/status';
import { findImageGroupBy } from '@/lib/product/image-groups-utils';

export type OrderStatusResult =
    | {
          ok: true;
          orderNo: string;
          status: string;
          creationDate: string;
          orderTotal: number;
          currency: string;
          itemCount: number;
          productItems: Array<{ name: string; imageUrl: string }>;
      }
    | { ok: false; error: string };

export async function loader({ context, request }: Route.LoaderArgs): Promise<Response> {
    const url = new URL(request.url);
    const rawOrderNo = url.searchParams.get('orderNo')?.trim() ?? '';
    const orderNo = rawOrderNo.replace(/^#/, '');

    if (!orderNo) {
        const result: OrderStatusResult = { ok: false, error: 'no_order_number' };
        return Response.json(result);
    }

    try {
        const clients = createApiClients(context);

        const { data: order } = await clients.shopperOrders.getOrder({
            params: { path: { orderNo } },
        });

        const productIds = (order.productItems ?? [])
            .map((i) => i.productId)
            .filter((id): id is string => typeof id === 'string' && id.length > 0);

        let productItems: Array<{ name: string; imageUrl: string }> = [];

        if (productIds.length > 0) {
            try {
                const { data: productsData } = await clients.shopperProducts.getProducts({
                    params: { query: { ids: productIds, expand: ['images'] } },
                });
                const productsById = Object.fromEntries((productsData?.data ?? []).map((p) => [p.id, p]));

                productItems = (order.productItems ?? []).map((item) => {
                    const product = item.productId ? productsById[item.productId] : undefined;
                    const group = findImageGroupBy(product?.imageGroups, { viewType: 'small' });
                    const image = group?.images?.[0];
                    const imageUrl =
                        image?.link?.startsWith('https://dyson-h')
                            ? (image.link ?? '')
                            : `https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/${item.productId}.png`;
                    return {
                        name: product?.name ?? (item as { productName?: string }).productName ?? 'Product',
                        imageUrl,
                    };
                });
            } catch {
                // non-fatal — omit images
            }
        }

        const result: OrderStatusResult = {
            ok: true,
            orderNo: order.orderNo ?? orderNo,
            status: resolveOrderStatus(order) ?? order.status ?? 'created',
            creationDate: order.creationDate ?? '',
            orderTotal: order.orderTotal ?? 0,
            currency: order.currency ?? 'GBP',
            itemCount: (order.productItems ?? []).reduce((acc, i) => acc + (i.quantity ?? 1), 0),
            productItems,
        };
        return Response.json(result);
    } catch {
        const result: OrderStatusResult = { ok: false, error: 'not_found' };
        return Response.json(result);
    }
}
