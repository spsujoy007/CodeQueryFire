export const metadata = {
    title: 'Articles | CodeQueryFire',
    description: 'Short programming articles with practical code examples from CodeQueryFire.',
};

const articles = [
    {
        topic: 'JavaScript',
        title: 'Keep zero when setting a default',
        body: 'A volume of zero means mute. Using || would replace it with the default volume. Use ?? to apply the default only when the value is null or undefined.',
        code: 'const volume = settings.volume ?? 50;',
    },
    {
        topic: 'React',
        title: 'Give each list item a stable key',
        body: 'When you sort a list, the first row can become the last. Use the post ID as the key so React keeps each row’s state with the right post.',
        code: 'posts.map(post => <Post key={post.id} post={post} />)',
    },
    {
        topic: 'CSS',
        title: 'Make a paragraph easier to read',
        body: 'On a wide screen, long lines make it hard to find the start of the next line. Limit the width of your article text with ch, a unit based on the width of the zero character in your font.',
        code: 'article p { max-width: 65ch; }',
    },
];

export default function ArticlesPage() {
    return (
        <main className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
            <header className="border-b-2 border-primary pb-5">
                <h1 className="text-3xl font-bold sm:text-4xl">Articles</h1>
                <p className="mt-2 text-gray-700">Short coding tips with examples you can try.</p>
            </header>
            <div className="divide-y divide-gray-300">
                {articles.map(({ topic, title, body, code }) => (
                    <article key={title} className="py-6">
                        <p className="text-xs font-bold uppercase tracking-widest text-[#b54708]">{topic}</p>
                        <h2 className="mt-2 text-xl font-bold">{title}</h2>
                        <p className="mt-2 leading-7 text-gray-800">{body}</p>
                        <pre className="mt-4 whitespace-pre-wrap break-words rounded-md bg-gray-900 p-4 text-sm text-white">
                            <code>{code}</code>
                        </pre>
                    </article>
                ))}
            </div>
        </main>
    );
}
