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
import { useEffect } from 'react';
import { useFetcher } from 'react-router';
import { useAuth } from '@/providers/auth';

type CustomerProfileData = { firstName: string; ownedProductIds: string[] };

export function useRecognisedShopper() {
    const auth = useAuth();
    const isRegistered = auth?.userType === 'registered';
    const fetcher = useFetcher<CustomerProfileData>();

    useEffect(() => {
        if (isRegistered && fetcher.state === 'idle' && !fetcher.data) {
            void fetcher.load('/resource/customer-profile');
        }
    }, [isRegistered, fetcher]);

    if (!isRegistered) return { firstName: null, ownedProductIds: [], isRegistered: false };
    return {
        firstName: fetcher.data?.firstName || null,
        ownedProductIds: fetcher.data?.ownedProductIds ?? [],
        isRegistered: true,
    };
}
