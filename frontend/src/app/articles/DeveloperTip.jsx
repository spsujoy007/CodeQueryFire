'use client';

import { useEffect, useState } from 'react';
import { Lightbulb, Shuffle } from 'lucide-react';

const tips = [
    ['Before you fix a bug,', 'write a failing test.'],
    ['Name your variables', 'for what they mean.'],
    ['Before you optimize,', 'measure what’s slow.'],
    ['Use comments to explain', 'why the code exists.'],
    ['When a request fails,', 'check the response first.'],
    ['Before you merge,', 'read your own diff.'],
    ['Test your forms', 'with the keyboard alone.'],
    ['When you build a list,', 'design its empty state.'],
];

export default function DeveloperTip() {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        setIndex(Math.floor(Math.random() * tips.length));
    }, []);

    function shuffle() {
        // A nonzero offset guarantees a different tip on every click.
        const offset = 1 + Math.floor(Math.random() * (tips.length - 1));
        setIndex(current => (current + offset) % tips.length);
    }

    const [lead, advice] = tips[index];

    return (
        <aside aria-label="Developer tip" className="relative isolate mb-8 overflow-hidden rounded-2xl border border-[#f1d9c4] bg-[#fff7ee] px-5 pb-7 pt-5 sm:px-8 sm:pb-9 sm:pt-6 lg:px-10">
            <svg aria-hidden="true" viewBox="0 0 400 300" className="pointer-events-none absolute -bottom-16 -right-16 -z-10 hidden w-[38%] text-[#ff8225]/25 md:block" fill="none" stroke="currentColor">
                {Array.from({ length: 14 }, (_, i) => (
                    <ellipse key={i} cx="220" cy="185" rx="185" ry="84" transform={`rotate(${i * 7 - 70} 220 185)`} />
                ))}
            </svg>
            <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#954009] sm:gap-2 sm:tracking-[0.14em]">
                    <Lightbulb size={18} aria-hidden="true" /> Developer tip
                </span>
                <button
                    type="button"
                    onClick={shuffle}
                    className="flex min-h-10 items-center gap-2 rounded-full border border-[#e8cbb1] bg-white px-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ac4500] sm:px-4"
                >
                    <Shuffle size={16} aria-hidden="true" /> Shuffle
                </button>
            </div>
            <p aria-live="polite" aria-atomic="true" className="mt-5 text-balance text-[clamp(1.75rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.045em]">
                {lead}{' '}
                <span className="block text-[#b84807]">{advice}</span>
            </p>
        </aside>
    );
}
