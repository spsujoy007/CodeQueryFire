"use client"

import Link from "next/link"
import { ArrowRight, Clock3, Code2, FileText } from "lucide-react"
import { MdBookmark } from "react-icons/md"
import { useSyncExternalStore } from "react"
import useAuthenticated from "@/Hooks/useAuthenticated"
import SaveButton from "./SaveButton"
import { savedPosts, subscribe } from "./bookmarks.mjs"

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" })

function SavedPrompt({ signedIn }) {
    return (
        <section className="flex flex-col items-center rounded-2xl border border-zinc-200 bg-white px-5 py-16 text-center shadow-sm sm:py-24">
            <div aria-hidden="true" className="relative mb-7 h-24 w-28">
                <div className="absolute inset-x-3 inset-y-1 -rotate-12 rounded-xl border border-orange-200 bg-orange-50" />
                <div className="absolute left-6 top-1 h-24 w-20 rotate-6 rounded-xl border border-zinc-200 bg-white p-3 shadow-md">
                    <MdBookmark className="absolute -top-1 right-1 text-3xl text-primary" />
                    <Code2 size={22} className="mb-3 text-zinc-700" />
                    <div className="mb-2 h-1 rounded bg-zinc-200" />
                    <div className="mb-2 h-1 w-3/4 rounded bg-zinc-200" />
                    <div className="h-1 w-1/2 rounded bg-orange-300" />
                </div>
            </div>
            <h2 className="text-xl font-semibold tracking-tight">
                {signedIn ? "No saved posts yet" : "Sign in to see your saved posts"}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600">
                {signedIn ? "Choose Save on a post to find it here later." : "Keep track of posts you want to revisit."}
            </p>
            <Link href={signedIn ? "/" : "/login"}
                className="mt-6 inline-flex items-center gap-3 rounded-lg bg-zinc-900 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-700">
                {signedIn ? "Browse posts" : "Sign in"} <ArrowRight size={16} aria-hidden />
            </Link>
        </section>
    )
}

export default function SavedPosts() {
    const { user, loading } = useAuthenticated()
    const snapshot = useSyncExternalStore(subscribe, () => {
        try { return JSON.stringify(savedPosts(user?.username)) }
        catch { return null }
    }, () => "[]")
    const posts = JSON.parse(snapshot) || []

    return (
        <main className="mx-auto max-w-4xl px-3 py-6 text-zinc-900 sm:px-8 sm:py-12">
            <header className="mb-6 flex items-center gap-3">
                <MdBookmark aria-hidden className="text-3xl text-primary sm:text-4xl" />
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Saved posts</h1>
                {posts.length > 0 && (
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-600">{posts.length}</span>
                )}
            </header>
            {loading ? (
                <div role="status" className="space-y-3 motion-safe:animate-pulse">
                    <span className="sr-only">Loading saved posts…</span>
                    {[1, 2, 3].map(row => <div key={row} className="h-24 rounded-xl bg-zinc-100" />)}
                </div>
            ) : snapshot === null ? (
                <p role="alert" className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-sm">
                    Allow browser storage to access your saved posts.
                </p>
            ) : posts.length === 0 ? (
                <SavedPrompt signedIn={Boolean(user?.username)} />
            ) : (
                <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                    {posts.map(post => (
                        <li key={post._id} className="flex items-center gap-3 px-4 py-5 transition-colors hover:bg-zinc-50 sm:gap-5 sm:px-6">
                            <div className="hidden rounded-xl bg-orange-50 p-3 text-orange-700 sm:block">
                                <FileText size={22} aria-hidden />
                            </div>
                            <div className="min-w-0 flex-1">
                                <Link className="block break-words font-semibold leading-6 hover:text-orange-700 hover:underline sm:text-lg"
                                    href={`/post/view?id=${encodeURIComponent(post._id)}`}>
                                    {post.title}
                                </Link>
                                {Number.isFinite(new Date(post.savedAt).getTime()) && (
                                    <p className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                                        <Clock3 size={14} aria-hidden /> Saved {dateFormat.format(new Date(post.savedAt))}
                                    </p>
                                )}
                            </div>
                            <SaveButton compact username={user.username} post={post}
                                className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-2xl text-primary hover:bg-orange-50" />
                        </li>
                    ))}
                </ul>
            )}
        </main>
    )
}
