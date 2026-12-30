// Keep full article copy out of the client-side search index.
export const stories = {
    'keep-zero-when-setting-a-default': {
        intro: 'You mute a video, reload the page, and the sound comes back at half volume. The saved setting is still zero. The bug happens when the player reads it.',
        sections: [
            {
                heading: 'Why the volume comes back',
                text: 'Logical OR checks whether its left operand is truthy. Zero fails that check, just like an empty string or false. The player ends up treating a deliberate choice exactly like a missing setting.',
                example: 'const settings = { volume: 0 };\nconst volume = settings.volume || 50;\n// volume is 50',
            },
            {
                heading: 'Default only when the value is missing',
                text: 'The nullish coalescing operator asks a narrower question: is the value null or undefined? If the user has never moved the slider, the missing property gives you undefined. If they muted the player, you get their zero back.',
            },
        ],
        exercise: 'Try the same line with an empty settings object, then with a volume of 0 and finally 25. You should get 50, 0 and 25. A value of −1 will also pass through, so check the allowed range separately.',
    },
    'stable-react-keys': {
        intro: 'Imagine editing a draft in a list of posts. You type a new title, sort by date, and suddenly your unfinished edit appears under a different post. The posts are in the right order. The input state is not.',
        sections: [
            {
                heading: 'A position is not a post',
                text: 'With an index key, the first row always has key 0. After sorting, React sees the same component type and key in that position. It can reuse the component, including its local draft, even though it now receives another post.',
                example: 'posts.map((post, index) => (\n  <Post key={index} post={post} />\n))',
            },
            {
                heading: 'Let the key travel with the data',
                text: 'Use an ID assigned when the post was created. React can then match each row to the same post across renders. The ID only needs to be unique among siblings. Generating a random key during rendering would instead reset the input on every render.',
            },
        ],
        exercise: 'Try typing into the second row and inserting a post at the top. With stable keys, the edited post moves to third place and takes its draft with it.',
    },
    'readable-paragraphs': {
        intro: 'Open a long article on a large monitor and read the first paragraph. If your eyes land on the same line twice, try narrowing the text column before changing the typeface.',
        sections: [
            {
                heading: 'Start with the text, not the screen',
                text: 'A width of 65ch gives you the space occupied by 65 zeros in the current font. Most fonts have letters of different widths, so this is a starting point rather than an exact character count. A maximum lets the paragraph shrink on phones.',
            },
            {
                heading: 'Give images more room',
                text: 'Put paragraphs and headings in a shared reading column. Center it with automatic inline margins and keep the cover outside that column. The image can fill the wider article while the headings still line up with the text.',
                example: '.reading-column {\n  max-inline-size: 65ch;\n  margin-inline: auto;\n  line-height: 1.7;\n}',
            },
        ],
        exercise: 'Compare the same paragraph at 50ch, 65ch and 80ch. Read across several line breaks at each width. Choose the setting that makes it easiest to pick up the next line, then check it again with larger browser text.',
    },
};
