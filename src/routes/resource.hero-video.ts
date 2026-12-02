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
import { createReadStream, statSync } from 'fs';
import { join } from 'path';
import type { Route } from './+types/resource.hero-video';

// Serves the hero video with HTTP range request support so browsers can seek/stream it.
// Files in public/ are not served as static files in MRT (all requests go through the SSR Lambda),
// so this resource route is the correct way to deliver binary assets.
// oxlint-disable-next-line typescript/require-await -- loader uses sync fs APIs; async is required by RR type contract
export async function loader({ request }: Route.LoaderArgs) {
    const filePath = join(
        process.cwd(),
        import.meta.env.DEV ? 'public/images/dyson-hero.mp4' : 'build/client/images/dyson-hero.mp4'
    );

    let stat;
    try {
        stat = statSync(filePath);
    } catch {
        throw new Response('Not Found', { status: 404 });
    }

    const fileSize = stat.size;
    const rangeHeader = request.headers.get('range');

    const toWebStream = (nodeStream: ReturnType<typeof createReadStream>): ReadableStream<Uint8Array> =>
        new ReadableStream({
            start(controller) {
                nodeStream.on('data', (chunk) => controller.enqueue(chunk as Uint8Array));
                nodeStream.on('end', () => controller.close());
                nodeStream.on('error', (err) => controller.error(err));
            },
            cancel() {
                nodeStream.destroy();
            },
        });

    if (rangeHeader) {
        const [rawStart, rawEnd] = rangeHeader.replace(/bytes=/, '').split('-');
        const start = parseInt(rawStart, 10);
        const end = rawEnd ? parseInt(rawEnd, 10) : Math.min(start + 1024 * 1024 - 1, fileSize - 1);
        const chunkSize = end - start + 1;

        return new Response(toWebStream(createReadStream(filePath, { start, end })), {
            status: 206,
            headers: {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': String(chunkSize),
                'Content-Type': 'video/mp4',
                'Cache-Control': 'public, max-age=31536000, immutable',
            },
        });
    }

    return new Response(toWebStream(createReadStream(filePath)), {
        status: 200,
        headers: {
            'Content-Length': String(fileSize),
            'Content-Type': 'video/mp4',
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=31536000, immutable',
        },
    });
}
