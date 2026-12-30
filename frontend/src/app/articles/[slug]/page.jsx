import localFont from 'next/font/local';
import { CopyButton, ReadingProgress } from './ReaderTools';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Flame } from 'lucide-react';
import { articles } from '../articles.mjs';
import { stories } from '../stories.mjs';

const geist = localFont({ src: '../../fonts/GeistVF.woff', weight: '100 900' });

export function generateStaticParams() {
    return articles.map(({ slug }) => ({ slug }));
}

function getArticle(slug) {
    const article = articles.find(item => item.slug === slug);
    if (!article) notFound();
    return article;
}

export function generateMetadata({ params }) {
    const { title, body } = getArticle(params.slug);
    return { title: `${title} | CodeQueryFire`, description: body };
}

export default function ArticlePage({ params }) {
    const article = getArticle(params.slug);
    const { slug, title, topic, cover, body, code } = article;
    const story = stories[slug];
    const next = articles[(articles.indexOf(article) + 1) % articles.length];

    return (
        <main className={`${geist.className} mx-auto max-w-4xl px-5 pb-20 pt-8 text-[#242220] sm:px-8 [&_*]:font-[inherit]`}>
            <article>
                <ReadingProgress />
                <header className="mx-auto max-w-2xl">
                    <Link href={`/articles#${topic.toLowerCase()}`} className="inline-flex items-center gap-2 text-sm hover:underline">
                        <ArrowLeft size={16} /> All articles
                    </Link>
                    <p className="mb-3 mt-8 flex items-center gap-3 text-xs before:h-1 before:w-9 before:rounded-full before:bg-primary font-bold uppercase tracking-widest text-[#a34408]">{topic}</p>
                    <h1 className="text-balance text-4xl font-bold leading-[1.06] tracking-[-0.045em] sm:text-[3.6rem]">{title}</h1>
                    <p className="mt-5 text-xl leading-relaxed text-stone-600">{body}</p>
                    <div className="my-7 flex flex-wrap items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-full bg-stone-900 text-primary">
                            <Flame fill="currentColor" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="font-semibold">CodeQueryFire</p>
                            <p className="text-sm text-stone-600">1 min read · <time dateTime="2026-12-28">Dec 28, 2026</time></p>
                        </div>
                        <div className="ml-auto"><CopyButton /></div>
                    </div>
                </header>
                <Image src={cover} alt="" width={1024} height={508} priority sizes="(max-width: 896px) 96vw, 832px" className="h-auto w-full rounded-xl" />
                <nav aria-label="In this article" className="mx-auto my-9 flex max-w-2xl flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
                    <span className="text-xs font-semibold uppercase tracking-widest text-stone-500">In this article</span>
                    {story.sections.map(({ heading }, index) => (
                        <a key={heading} href={`#section-${index + 1}`} className="hover:underline underline-offset-4">
                            <span className="mr-2 text-[#a34408]">{String(index + 1).padStart(2, '0')}</span>{heading}
                        </a>
                    ))}
                </nav>
                <div className="mx-auto max-w-2xl space-y-10 text-lg leading-[1.75] sm:text-[21px] [&_p]:!font-serif">
                    <p>{story.intro}</p>
                    {story.sections.map(({ heading, text, example }, index) => (
                        <section id={`section-${index + 1}`} key={heading} className="scroll-mt-24 space-y-5">
                            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{heading}</h2>
                            <p>{text}</p>
                            <div className="overflow-hidden rounded-2xl bg-[#1c1c20] text-stone-50">
                                <div className="flex items-center justify-between bg-white/5 py-1 pl-5 pr-2">
                                    <span className="text-sm font-medium text-orange-300">{topic === 'React' ? 'JSX' : topic}</span>
                                    <CopyButton code={example ?? code} />
                                </div>
                                <pre className="overflow-x-auto p-5 text-sm leading-7 sm:text-base"><code className="!font-mono">{example ?? code}</code></pre>
                            </div>
                        </section>
                    ))}
                    <aside className="rounded-2xl bg-[#fff6ec] p-6 sm:p-8">
                        <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-[#99410b]">Try it yourself</h2>
                        <p>{story.exercise}</p>
                    </aside>
                </div>
            </article>
            {next !== article && (
                <Link href={`/articles/${next.slug}`} className="group mx-auto mt-16 block max-w-2xl">
                    <span className="flex items-center gap-2 text-sm font-semibold text-[#a34408]">Read next · {next.topic} <ArrowRight size={16} /></span>
                    <span className="mt-2 block text-2xl font-bold group-hover:underline">{next.title}</span>
                </Link>
            )}
        </main>
    );
}
