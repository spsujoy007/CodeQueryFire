import Image from 'next/image';
import localFont from 'next/font/local';
import { CalendarDays, ChevronDown, CodeXml, Flame, Pin } from 'lucide-react';
import DeveloperTip from './DeveloperTip';

const geist = localFont({ src: '../fonts/GeistVF.woff', weight: '100 900' });

export const metadata = {
    title: 'Articles | CodeQueryFire',
    description: 'Short programming articles with practical code examples from CodeQueryFire.',
};

const articles = [
    {
        topic: 'JavaScript',
        cover: '/images/article-volume.jpg',
        pinned: true,
        title: 'Keep zero when setting a default',
        body: 'A volume of zero means mute. Using || would replace it with the default volume. Use ?? to apply the default only when the value is null or undefined.',
        code: 'const volume = settings.volume ?? 50;',
    },
    {
        topic: 'React',
        cover: '/images/article-keys.jpg',
        title: 'Give each list item a stable key',
        body: 'When you sort a list, the first row can become the last. Use the post ID as the key so React keeps each row’s state with the right post.',
        code: 'posts.map(post => <Post key={post.id} post={post} />)',
    },
    {
        topic: 'CSS',
        cover: '/images/article-reading.jpg',
        title: 'Make a paragraph easier to read',
        body: 'On a wide screen, long lines make it hard to find the start of the next line. Limit the width of your article text with ch, a unit based on the width of the zero character in your font.',
        code: 'article p { max-width: 65ch; }',
    },
];

export default function ArticlesPage() {
    return (
        <main className={`${geist.className} mx-auto max-w-[1400px] px-2 pb-10 pt-4 text-[#201d1c] sm:px-4 md:pt-8 [&_*]:font-[inherit]`}>
            <DeveloperTip />
            <header className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Articles</h1>
                <p className="mt-1 text-[#514e4c]">Short coding tips with examples you can try.</p>
            </header>
            <div className="space-y-6">
                {articles.map(({ topic, title, body, code, cover, pinned }) => (
                    <article key={title} className="grid gap-5 rounded-xl border border-[#cec8c3] bg-[#faf9f8] p-4 sm:p-5 [@media(min-width:900px)]:grid-cols-2 xl:gap-8 xl:p-6 2xl:p-8">
                        <div className="flex min-w-0 flex-col">
                            <time dateTime="2026-12-28" className="flex items-center gap-2 text-sm font-semibold uppercase text-[#514e4c]">
                                <CalendarDays size={18} aria-hidden="true" />
                                Dec 28, 2026
                            </time>
                            <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight xl:text-3xl 2xl:text-[2rem]">{title}</h2>
                            <p className="mt-3 leading-relaxed text-[#494644] 2xl:text-lg">{body}</p>
                            <p className="mb-6 mt-4 flex items-center gap-2.5 font-semibold">
                                <span className="grid size-9 place-items-center rounded-full bg-[#211e1c] text-primary shadow-sm">
                                    <Flame size={21} fill="currentColor" aria-hidden="true" />
                                </span>
                                CodeQueryFire
                            </p>
                            <footer className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-3 text-sm font-medium text-[#514e4c] sm:gap-x-4">
                                {pinned && (
                                    <span className="flex items-center gap-1.5">
                                        <Pin size={17} aria-hidden="true" /> Pinned
                                    </span>
                                )}
                                <details className="group min-w-0 open:order-last open:w-full">
                                    <summary className="flex w-fit cursor-pointer items-center gap-1.5 rounded hover:text-black focus-visible:outline-blue-700">
                                        <CodeXml size={18} aria-hidden="true" />
                                        Code example
                                        <ChevronDown size={15} className="group-open:rotate-180" aria-hidden="true" />
                                    </summary>
                                    <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-gray-900 p-4 text-white">
                                        <code className="!font-mono">{code}</code>
                                    </pre>
                                </details>
                                <span className="rounded-full border border-[#788fff] px-2.5 py-0.5 text-[#2643bf]">{topic}</span>
                            </footer>
                        </div>
                        <div className="relative order-first aspect-[2/1] w-full self-center overflow-hidden rounded-xl [@media(min-width:900px)]:order-last [@media(min-width:900px)]:aspect-[1.9/1] [@media(min-width:900px)]:min-h-[245px]">
                            <Image
                                src={cover}
                                alt=""
                                fill
                                priority={pinned}
                                sizes="(min-width: 1560px) 640px, (min-width: 900px) 45vw, 96vw"
                                className="object-cover"
                            />
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}
