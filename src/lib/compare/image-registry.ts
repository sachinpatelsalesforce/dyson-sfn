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

// Client-side registry: tiles write here via useEffect; compare tray subscribes via
// useSyncExternalStore so it re-renders whenever new image URLs are registered.
const registry = new Map<string, string>();
let epoch = 0;
const listeners = new Set<() => void>();

export function registerTileImage(id: string, url: string | undefined): void {
    if (!url || registry.get(id) === url) return;
    registry.set(id, url);
    epoch++;
    listeners.forEach((l) => l());
}

export function getTileImage(id: string): string | undefined {
    return registry.get(id);
}

/** useSyncExternalStore subscribe arg */
export function subscribeRegistry(listener: () => void): () => void {
    listeners.add(listener);
    return () => void listeners.delete(listener);
}

/** useSyncExternalStore getSnapshot arg — returns a stable number that increments on change */
export function getRegistryEpoch(): number {
    return epoch;
}
