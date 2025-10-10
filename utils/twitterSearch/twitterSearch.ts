import axios from "axios"
import { CustomError } from "../services"
import { createCustomError } from "../helpers"
import { TWITTER_BEARER_TOKEN } from "../../config/env"

export const twitterSearch = async (query: string) => {
	try {
		console.log("Initiating twitter search")
		const { data } = await axios.get(
			"https://api.x.com/2/tweets/search/recent", 
			{
				headers: {
					Authorization: `Bearer ${TWITTER_BEARER_TOKEN}`,
				},
				params: {
					query: `${query} lang:en -is:retweet -is:reply`,
					max_results: 10,
					"tweet.fields": "created_at,public_metrics,author_id,text",
				},
			}
		)

		if (!data.data || data.data.length === 0) {
			console.warn(`No tweets found for query "${query}"`)
			return []
		}
		console.log(data.data)
		// Rank tweets by engagement
		const ranked = data.data
			.map((tweet: any) => {
				const metrics = tweet.public_metrics || {}
				const score =
					(metrics.like_count ?? 0) * 1 +
					(metrics.retweet_count ?? 0) * 2 +
					(metrics.reply_count ?? 0) * 0.5 +
					(metrics.quote_count ?? 0) * 1
				return { ...tweet, score }
			})
			.sort((a: any, b: any) => b.score - a.score)
			.slice(0, 3) // Keep only top 3 most relevant

		console.log("Twitter search complete")
        console.log(ranked)
		return ranked
	} catch (error) {
		const err = error as CustomError
		console.error("Twitter Search Error:", err.message)
		// const newError = createCustomError(err.message, err.statusCode || 500)
		// throw newError
        return []
	}
}
