import { cache } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import PostDetails from '@/components/Posts/Post details/PostDetails'
import { fetchPost } from '@/components/Posts/postDetails.mjs'

// Share a single request between metadata and the page, without caching across visits.
const getPost = cache(fetchPost)

export async function generateMetadata({ searchParams }) {
    const { post } = await getPost(searchParams.id)
    if (!post) {
        return { title: 'Post unavailable | CodeQueryFire', robots: { index: false } }
    }

    return {
        title: post.title,
        openGraph: {
            title: post.title,
            images: [{
                url: 'https://res.cloudinary.com/cloudinarybysp/image/upload/v1685516074/y3juhac1c3tp4b1txsiv.png',
                width: 800,
                height: 500,
                alt: post.title,
            }],
        },
    }
}

export default async function PostDetailsPage({ searchParams }) {
    const { status, post } = await getPost(searchParams.id)
    if (status === 404) notFound()
    if (!post) {
        return (
            <p role="alert" className="p-6 text-center">
                Could not load this post. Please try again later or{' '}
                <Link href="/" className="text-primary underline">return home</Link>.
            </p>
        )
    }

    return (
        <div className="w-full h-full bg-background">
            <PostDetails key={post._id} post={post} />
        </div>
    )
}
