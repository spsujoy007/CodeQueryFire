import Link from 'next/link';
import { articles } from './articles.mjs';
import Image from 'next/image';
import localFont from 'next/font/local';
import { ChevronDown, CodeXml, Flame, Pin } from 'lucide-react';
import DeveloperTip from './DeveloperTip';

const geist = localFont({ src: '../fonts/GeistVF.woff', weight: '100 900' });

export const metadata = {
    title: 'Articles | CodeQueryFire',
    description: 'Short programming articles with practical code examples from CodeQueryFire.',
};

const topicStyles = {
    JavaScript: '[--accent:245_158_11] [--ink:#78350f]',
    React: '[--accent:14_165_233] [--ink:#075985]',
    CSS: '[--accent:139_92_246] [--ink:#5b21b6]',
};

export default function ArticlesPage() {
    return (
        <main className={`${geist.className} mx-auto max-w-[1400px] px-2 pb-10 pt-4 text-[#201d1c] sm:px-4 md:pt-8 [&_*]:font-[inherit]`}>
            <DeveloperTip />
            <header className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Articles</h1>
                <p className="mt-1 text-[#514e4c]">Short coding tips with examples you can try.</p>
            </header>
            <div className="space-y-6">
                {articles.map(({ slug, topic, title, body, code, cover, pinned }) => (
                    <article
                        id={topic.toLowerCase()}
                        key={slug}
                        className={`group/card relative grid scroll-mt-20 gap-5 py-4 pl-5
                            sm:py-5 sm:pl-6 [@media(min-width:900px)]:grid-cols-2 xl:gap-8 xl:pl-8
                            ${topicStyles[topic] ?? '[--accent:100_116_139] [--ink:#334155]'}`}
                    >
                        <span aria-hidden="true" className="absolute inset-y-4 left-0 w-1.5 rounded-full bg-[rgb(var(--accent))] sm:inset-y-5" />
                        <div className="flex min-w-0 flex-col">
                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                                <span className="rounded-md bg-[rgb(var(--accent)/0.15)] px-2.5 py-1 text-[color:var(--ink)]">{topic}</span>
                                {pinned && (
                                    <span className="flex items-center gap-1 text-[#a34408]">
                                        <Pin size={14} aria-hidden="true" /> Pinned
                                    </span>
                                )}
                            </div>
                            <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight xl:text-3xl 2xl:text-[2rem]">
                                <Link href={`/articles/${slug}`} className="hover:underline underline-offset-4">{title}</Link>
                            </h2>
                            <p className="mt-3 leading-relaxed text-[#494644] 2xl:text-lg">{body}</p>
                            <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6 text-sm">
                                <div className="flex items-center gap-2.5">
                                    <span className="grid size-10 place-items-center rounded-full bg-[#211e1c] text-primary">
                                        <Flame size={22} fill="currentColor" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">CodeQueryFire</p>
                                        <time dateTime="2026-12-28" className="text-xs text-[#655f5a]">Dec 28, 2026</time>
                                    </div>
                                </div>
                                <details className="group min-w-0 open:order-last open:w-full">
                                    <summary className="flex w-fit cursor-pointer items-center gap-1.5 min-h-11 rounded-xl bg-[#292421] px-4 font-semibold text-white transition-colors hover:bg-[#49372a] focus-visible:outline-offset-4 focus-visible:outline-[#ac4500]">
                                        <CodeXml className="text-primary" size={18} aria-hidden="true" />
                                        Code example
                                        <ChevronDown size={15} className="group-open:rotate-180" aria-hidden="true" />
                                    </summary>
                                    <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-gray-900 p-4 text-white">
                                        <code className="!font-mono">{code}</code>
                                    </pre>
                                </details>
                            </footer>
                        </div>
                        <Link href={`/articles/${slug}`} aria-label={`Read ${title}`} className="relative order-first aspect-[2/1] w-full self-center overflow-hidden rounded-xl [@media(min-width:900px)]:order-last [@media(min-width:900px)]:aspect-[1.9/1] [@media(min-width:900px)]:min-h-[245px]">
                            <Image
                                src={cover}
                                alt=""
                                fill
                                priority={pinned}
                                sizes="(min-width: 1560px) 640px, (min-width: 900px) 45vw, 96vw"
                                className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/card:scale-105"
                            />
                        </Link>
                    </article>
                ))}
            </div>
        </main>
    );
}
