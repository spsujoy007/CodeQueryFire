"use client"

import axios from "axios"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { BiLike, BiSolidLike } from "react-icons/bi"

export default function LikeButton({ postId, signedIn }) {
    const router = useRouter()
    const [likes, setLikes] = useState(null)
    const [pending, setPending] = useState(true)
    const [retry, setRetry] = useState(0)
    const url = `${process.env.NEXT_PUBLIC_SERVER}/post/${postId}/likes`

    useEffect(() => {
        const controller = new AbortController()
        axios.get(url, { withCredentials: signedIn, signal: controller.signal })
            .then(response => setLikes(response.data.data))
            .catch(error => {
                if (!axios.isCancel(error)) setLikes(null)
            })
            .finally(() => {
                if (!controller.signal.aborted) setPending(false)
            })
        return () => controller.abort()
    }, [url, signedIn, retry])

    async function toggleLike() {
        if (!signedIn) return router.push("/login")
        setPending(true)
        if (!likes) {
            setRetry(value => value + 1)
            return
        }
        try {
            const response = await axios({
                method: likes.liked ? "delete" : "put",
                url,
                withCredentials: true
            })
            setLikes(response.data.data)
        } catch (error) {
            if (error.response?.status === 401) router.push("/login")
            else toast.error("Could not update your like. Try again.")
        } finally {
            setPending(false)
        }
    }

    const label = !signedIn ? "Sign in to like" : !likes ? "Reload likes" : likes.liked ? "Unlike" : "Like"
    return (
        <button type="button" disabled={pending} onClick={toggleLike}
            title={label} aria-label={label} aria-pressed={likes?.liked} aria-busy={pending}
            className={`flex items-center justify-center gap-2 rounded-md py-1 text-2xl disabled:opacity-60 ${
                likes?.liked ? "bg-orange-50 text-orange-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}>
            {likes?.liked ? <BiSolidLike aria-hidden /> : <BiLike aria-hidden />}
            <span className="text-sm font-semibold" aria-live="polite">
                {likes?.count ?? (pending ? "…" : signedIn ? "Retry" : "Like")}
            </span>
        </button>
    )
}
