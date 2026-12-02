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
/* oxlint-disable custom/color-linter -- ACS demo banner uses explicit Dyson brand purple; no token equivalent exists */

type Props = {
    contextSentence: string;
};

export function AcsBanner({ contextSentence }: Props) {
    return (
        <div className="mb-6 overflow-hidden rounded-xl border border-purple-200 bg-gradient-to-r from-purple-50 to-violet-50">
            <div className="flex items-start gap-3 px-4 py-3.5">
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6a0dad] to-[#9b30d9]">
                    <svg viewBox="0 0 24 24" className="size-3.5 fill-white" aria-hidden="true">
                        <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74z" />
                    </svg>
                </div>
                <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-purple-700">
                            Personalised for you
                        </span>
                        <span className="rounded-full border border-purple-300 bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-purple-500">
                            ACS
                        </span>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-700">{contextSentence}</p>
                </div>
            </div>
        </div>
    );
}
