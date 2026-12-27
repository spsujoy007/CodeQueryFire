const changeEvent = "codequeryfire:bookmarks"
const prefix = username => `codequeryfire:saved:${encodeURIComponent(username)}:`
const key = (username, id) => prefix(username) + encodeURIComponent(id)

export function isSaved(username, id) {
    return Boolean(username && id && localStorage.getItem(key(username, id)) !== null)
}

export function setSaved(username, post, saved) {
    if (!username || !post?._id || !post.title) throw new Error("Missing bookmark details")
    const storageKey = key(username, post._id)
    if (saved) {
        localStorage.setItem(storageKey, JSON.stringify({
            _id: post._id, title: post.title, savedAt: Date.now()
        }))
    } else {
        localStorage.removeItem(storageKey)
    }
    window.dispatchEvent(new Event(changeEvent))
}

export function savedPosts(username) {
    const posts = []
    if (!username) return posts
    const accountPrefix = prefix(username)
    for (let i = 0; i < localStorage.length; i++) {
        const storageKey = localStorage.key(i)
        if (!storageKey?.startsWith(accountPrefix)) continue
        try {
            const post = JSON.parse(localStorage.getItem(storageKey))
            if (typeof post?.title === "string" && typeof post._id === "string" &&
                key(username, post._id) === storageKey) posts.push(post)
        } catch (error) {
            if (!(error instanceof SyntaxError)) throw error
        }
    }
    return posts.sort((a, b) => b.savedAt - a.savedAt)
}

export function subscribe(callback) {
    window.addEventListener(changeEvent, callback)
    window.addEventListener("storage", callback)
    return () => {
        window.removeEventListener(changeEvent, callback)
        window.removeEventListener("storage", callback)
    }
}
