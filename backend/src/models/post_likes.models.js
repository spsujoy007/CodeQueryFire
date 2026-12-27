import mongoose, {Schema} from "mongoose";

const PostLikesSchema = new Schema({
    post_id: {
        type: Schema.Types.ObjectId,
        ref: "Post"
    },
    liker_id: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    reaction: {
        type: String,
        required: true
    }
}, { timestamps: true })

PostLikesSchema.index({ post_id: 1, reaction: 1, liker_id: 1 }, { unique: true })

export const PostLike = mongoose.model("PostLike", PostLikesSchema)
