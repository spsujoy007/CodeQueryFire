import mongoose from "mongoose"
import { Post } from "../models/post.models.js"
import { PostLike } from "../models/post_likes.models.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const postLikes = asyncHandler(async (req, res) => {
    const { id } = req.params
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json(new ApiResponse(400, {}, "Invalid post ID"))
    }
    if (!await Post.exists({ _id: id })) {
        return res.status(404).json(new ApiResponse(404, {}, "Post not found"))
    }

    const filter = { post_id: id, reaction: "like" }
    const ownLike = { ...filter, liker_id: req.user?._id }
    if (req.method === "PUT") {
        await PostLike.updateOne(ownLike, { $setOnInsert: ownLike }, { upsert: true })
    } else if (req.method === "DELETE") {
        await PostLike.deleteOne(ownLike)
    }

    const [count, liked] = await Promise.all([
        PostLike.countDocuments(filter),
        req.user && PostLike.exists(ownLike)
    ])
    res.set("Cache-Control", "private, no-store")
    res.json(new ApiResponse(200, { count, liked: Boolean(liked) }))
})
