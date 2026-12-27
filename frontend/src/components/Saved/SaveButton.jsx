"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import toast from "react-hot-toast"
import { MdBookmark, MdBookmarkBorder } from "react-icons/md"
import { isSaved, setSaved, subscribe } from "./bookmarks.mjs"

export default function SaveButton({ username, loading, post, className, onChange }) {
    const saved = useSyncExternalStore(subscribe, () => {
        try { return isSaved(username, post?._id) }
        catch { return null }
    }, () => false)

    if (!loading && !username) {
        return <Link href="/login" className={className}>Sign in to save</Link>
    }

    function toggle() {
        try {
            setSaved(username, post, !saved)
            toast.success(saved ? "Post removed from Saved" : "Post saved")
            onChange?.()
        } catch {
            toast.error("Could not update saved posts in this browser.")
        }
    }

    return <button type="button" className={className} onClick={toggle}
        disabled={loading || !post?._id || saved === null} aria-pressed={saved === true}>
        {saved ? <MdBookmark aria-hidden /> : <MdBookmarkBorder aria-hidden />}
        {saved === null ? "Storage unavailable" : saved ? "Remove from Saved" : "Save"}
    </button>
}
