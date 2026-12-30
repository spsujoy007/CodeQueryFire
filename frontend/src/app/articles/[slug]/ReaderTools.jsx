'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';

export function ReadingProgress() {
    const bar = useRef(null);
    useEffect(() => {
        const element = bar.current;
        const article = element?.closest('article');
        if (!article) return;

        function update() {
            if (!element.isConnected) return;
            const { top, height } = article.getBoundingClientRect();
            const fraction = -top / Math.max(1, height - window.innerHeight);
            element.style.transform = `scaleX(${Math.min(1, Math.max(0, fraction))})`;
        }
        const observer = new ResizeObserver(update);
        observer.observe(article);
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, []);
    return <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-0 z-[100] h-1 origin-left scale-x-0 bg-primary" />;
}

export function CopyButton({ code }) {
    const [status, setStatus] = useState('');
    const timer = useRef();
    useEffect(() => () => clearTimeout(timer.current), []);
    const Icon = status === 'Copied' ? Check : code ? Copy : Link2;

    async function copy() {
        try {
            await navigator.clipboard.writeText(code ?? window.location.href.split('#')[0]);
            setStatus('Copied');
        } catch {
            setStatus('Copy failed');
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setStatus(''), 2200);
    }

    return (
        <button type="button" onClick={copy} aria-live="polite"
            className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium ${code ? 'text-stone-200 hover:bg-white/10' : 'bg-stone-100 hover:bg-stone-200'}`}>
            <Icon size={16} aria-hidden="true" />
            {status || (code ? 'Copy' : 'Copy link')}
        </button>
    );
}
