import { Post } from '../models/post.models.js'
import { User } from '../models/users.models.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/AsyncHandler.js'

const commonWords = new Set('a an the how do does is are in of on for to with and what can i'.split(' '))
const escapeRegex = text => text.replace(/[.*+?^$()|[\]\\]/g, '\\$&')

export function searchTerms(query) {
    const words = [...new Set(query.toLowerCase().split(/\s+/))]
    const keywords = words.map(word => word.replace(/[,;:!?]+$/, ''))
        .filter(word => word && !commonWords.has(word))
    // Keep literal searches like "??" or "in" usable.
    return keywords.length ? [...new Set(keywords)] : [query]
}

const matches = (field, regex) => ({
    $regexMatch: { input: { $ifNull: [field, ''] }, regex },
})

export function postSearchPipeline(query) {
    const terms = searchTerms(query).map(escapeRegex)
    const anyTerm = new RegExp(terms.join('|'), 'i')
    const phrase = escapeRegex(query)

    // Count each term once, in its strongest field. Repetition in a long
    // description shouldn't outrank a title containing all the keywords.
    const hits = terms.map(term => {
        const regex = new RegExp(term, 'i')
        return {
            $switch: {
                branches: [
                    { case: matches('$title', regex), then: 3 },
                    { case: matches('$topicText', regex), then: 2 },
                    { case: matches('$details', regex), then: 1 },
                ],
                default: 0,
            },
        }
    })
    const countHits = minimum => ({
        $size: { $filter: { input: '$hits', cond: { $gte: ['$$this', minimum] } } },
    })

    return [
        { $match: { $or: [{ title: anyTerm }, { 'topics.name': anyTerm }, { details: anyTerm }] } },
        { $set: {
            topicText: { $reduce: {
                input: '$topics.name', initialValue: '',
                in: { $concat: ['$$value', ' ', '$$this'] },
            } },
        } },
        { $project: {
            title: 1, createdAt: 1, hits,
            exact: matches('$title', new RegExp('^' + phrase + '$', 'i')),
            phrase: matches('$title', new RegExp(phrase, 'i')),
        } },
        { $set: { coverage: countHits(1), titleHits: countHits(3), topicOrTitleHits: countHits(2) } },
        { $match: { coverage: { $gte: Math.ceil(terms.length / 2) } } },
        { $sort: { exact: -1, phrase: -1, coverage: -1, titleHits: -1, topicOrTitleHits: -1, createdAt: -1, _id: -1 } },
        { $limit: 5 },
        { $project: { title: 1 } },
    ]
}

export const search = asyncHandler(async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : ''
    if (query.length < 2 || query.length > 80 || /[\x00-\x1f]/.test(query)) {
        return res.status(400).json(new ApiResponse(400, {}, 'Enter 2 to 80 characters.'))
    }

    // Search for literal text, including punctuation in names such as C++ and Node.js.
    const pattern = new RegExp(escapeRegex(query), 'i')
    const [posts, users] = await Promise.all([
        Post.aggregate(postSearchPipeline(query)).option({ maxTimeMS: 2000 }),
        User.aggregate([
            { $project: {
                _id: 0,
                username: 1,
                full_name: { $concat: ['$first_name', ' ', '$last_name'] },
            } },
            { $match: { username: { $type: 'string', $ne: '' }, $or: [{ username: pattern }, { full_name: pattern }] } },
            { $sort: { username: 1 } },
            { $limit: 4 },
        ]).option({ maxTimeMS: 2000 }),
    ])

    return res.status(200).json(new ApiResponse(200, { posts, users }))
})
