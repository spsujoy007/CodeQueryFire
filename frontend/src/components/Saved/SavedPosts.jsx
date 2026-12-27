"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import useAuthenticated from "@/Hooks/useAuthenticated"
import SaveButton from "./SaveButton"
import { savedPosts, subscribe } from "./bookmarks.mjs"

export default function SavedPosts() {
    const { user, loading } = useAuthenticated()
    const snapshot = useSyncExternalStore(subscribe, () => {
        try { return JSON.stringify(savedPosts(user?.username)) }
        catch { return null }
    }, () => "[]")
    const posts = JSON.parse(snapshot) || []

    return <main className="mx-auto max-w-3xl p-4 md:p-8">
        <h1 className="mb-4 text-3xl font-bold">Saved posts</h1>
        {loading ? <p role="status">Loading saved posts…</p>
            : !user?.username ? <Link className="text-primary underline" href="/login">Sign in to view saved posts</Link>
            : snapshot === null ? <p role="alert">Browser storage is unavailable.</p>
            : posts.length === 0 ? <p>No saved posts yet. <Link className="text-primary underline" href="/">Browse posts</Link></p>
            : <ul className="divide-y rounded-md border bg-white">{posts.map(post =>
                <li key={post._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <Link className="break-words font-semibold hover:underline"
                        href={`/post/view?id=${encodeURIComponent(post._id)}`}>
                        {post.title}
                    </Link>
                    <SaveButton username={user.username} post={post} className="flex items-center gap-1 text-sm text-primary" />
                </li>
            )}</ul>}
    </main>
}
