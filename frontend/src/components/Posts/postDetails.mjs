export function postHref(title, id) {
    const name = title?.replace(/[\\/]+/g, ' ').trim()
    const slug = !name || ['.', '..', 'makepost'].includes(name) ? 'view' : name
    return `/post/${encodeURIComponent(slug)}?id=${encodeURIComponent(id)}`
}

export async function fetchPost(id) {
    if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) {
        return { status: 404 }
    }

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER}/post/post_details?id=${id}`, {
            cache: 'no-store',
            signal: AbortSignal.timeout(10000),
        })
        if (response.status === 404) return { status: 404 }
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
            return { status: 502 }
        }

        const { data } = await response.json()
        if (data && !data.post) return { status: 404 }
        if (data?.post?._id !== id.toLowerCase() || typeof data.post.title !== 'string') {
            return { status: 502 }
        }
        return { status: 200, post: data.post }
    } catch {
        return { status: 502 }
    }
}
