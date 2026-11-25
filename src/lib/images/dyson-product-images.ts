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

/**
 * Maps Dyson SFCC master product IDs to CDN primary image URLs.
 * SFCC assigns human-readable IDs (e.g. "dyson-v15") to master products;
 * SCAPI returns these in search suggestions but provides no image object.
 * This map bridges master product ID → Dyson CDN image URL for the fallback.
 */
export const DYSON_MASTER_PRODUCT_IMAGES: Record<string, string> = {
    'dyson-02-probiotic':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/586143-01.png',
    'dyson-airsmooth':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/493090-01.png',
    'dyson-airstrait':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/650108-01.png',
    'dyson-airwrap-co-anda2x':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/598792-01.png',
    'dyson-airwrap-id':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/107183-01.png',
    'dyson-airwrap-origin':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/112905-01.png',
    'dyson-amino': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/123415-01.png',
    'dyson-ball-animal':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/394520-01.png',
    'dyson-big-ball':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/640997-01.png',
    'dyson-big-ball-cylinder-2':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/232573-01.png',
    'dyson-big-ball-konical':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/653668-01.png',
    'dyson-big-quiet-formaldehyde':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/545814-01.png',
    'dyson-car-boat':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/586121-01.png',
    'dyson-chitosan':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/572592-01.png',
    'dyson-cinetic-big-ball-2':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/228428-01.png',
    'dyson-clean-wash-hygiene':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/431999-01.png',
    'dyson-cool': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/300910-01.png',
    'dyson-cool-cf1':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/586374-01.png',
    'dyson-corrale':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/408108-01.png',
    'dyson-corrale-coolshine':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/600095-01.png',
    'dyson-cu-beam-quad':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/302221-01.png',
    'dyson-hot-cool':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/473399-01.png',
    'dyson-hot-cool-hf1':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/586344-01.png',
    'dyson-hushjet':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/699290-01.png',
    'dyson-hushjet-mini-cool':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/641010-01.png',
    'dyson-lightcycle-morph':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/302217-01.png',
    'dyson-lightcycle-morph-pendant':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/302219-01.png',
    'dyson-omega': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/879469-01.png',
    'dyson-pencilvac':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/492690-01.png',
    'dyson-pencilwash':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/637218-01.png',
    'dyson-purifier-cool-pc1':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/544903-01.png',
    'dyson-purifier-cool-pc2':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/544535-01.png',
    'dyson-purifier-hot-cool-hp1':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/544837-01.png',
    'dyson-purifier-hot-cool-hp2':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/544557-01.png',
    'dyson-purifier-humidify-cool-ph2':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/544587-01.png',
    'dyson-r1-nurovi-dry':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/664869-01.png',
    'dyson-r2-nurovi-wash-dry':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/664879-01.png',
    'dyson-spot-scrub-ai':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/586180-01.png',
    'dyson-supersonic':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/113279-01.png',
    'dyson-supersonic-nural':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/122614-01.png',
    'dyson-supersonic-oral':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/499201-01.png',
    'dyson-supersonic-oral-origin':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/499203-01.png',
    'dyson-supersonic-origin':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/107833-01.png',
    'dyson-supersonic-r':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/122783-01.png',
    'dyson-supersonic-travel':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/702276-01.png',
    'dyson-v10': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/637628-01.png',
    'dyson-v10-konical':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/419633-01.png',
    'dyson-v12': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/637759-01.png',
    'dyson-v12s-detect-slim-submarine':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/485296-01.png',
    'dyson-v15': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/637722-01.png',
    'dyson-v15s-detect-submarine':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/589623-01.png',
    'dyson-v16-piston-animal':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary-locale/en_GB/499087-01.png',
    'dyson-v8-cyclone':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/589596-01.png',
    'dyson-w1-pencilwash':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/699286-01.png',
    'dyson-zone': 'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/683293-01.png',
    'dyson-zone-absolute-plus':
        'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/683291-01.png',
};
