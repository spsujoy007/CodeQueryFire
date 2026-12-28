export const MAX_TOPICS = 5

export function addTopics(current, text, { paste = false } = {}) {
    const topics = [...current]
    const candidates = paste ? text.trim().split(/\s+/) : [text.trim()]

    for (const tag of candidates) {
        if (topics.length >= MAX_TOPICS) break
        if (tag && !topics.some(topic => topic.toLowerCase() === tag.toLowerCase())) {
            topics.push(tag)
        }
    }
    return topics
}
