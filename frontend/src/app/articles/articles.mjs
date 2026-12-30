export const articles = [
    {
        slug: 'keep-zero-when-setting-a-default',
        topic: 'JavaScript',
        cover: '/images/article-volume.jpg',
        pinned: true,
        title: 'Keep zero when setting a default',
        body: 'A volume of zero means mute. Using || would replace it with the default volume. Use ?? to apply the default only when the value is null or undefined.',
        code: 'const volume = settings.volume ?? 50;',
    },
    {
        slug: 'stable-react-keys',
        topic: 'React',
        cover: '/images/article-keys.jpg',
        title: 'Give each list item a stable key',
        body: 'When you sort a list, the first row can become the last. Use the post ID as the key so React keeps each row’s state with the right post.',
        code: 'posts.map(post => <Post key={post.id} post={post} />)',
    },
    {
        slug: 'readable-paragraphs',
        topic: 'CSS',
        cover: '/images/article-reading.jpg',
        title: 'Make a paragraph easier to read',
        body: 'On a wide screen, long lines make it hard to find the start of the next line. Limit the width of your article text with ch, a unit based on the width of the zero character in your font.',
        code: 'article p { max-width: 65ch; }',
    },
];
