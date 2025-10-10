import { NextFunction, Request, Response } from "express"
import z, { boolean } from "zod"
import { createCustomError } from "../utils/helpers"
import { sentimentResearch } from "../ai/sentimentResearch"
import { dataSearch } from "../ai/dataSearch"
import { twitterSearch } from "../utils/twitterSearch/twitterSearch"

const SentimentRequestSchema = z.object({
	asset: z.string(),
})

export const getSentiment = async (
	req: Request,
	res: Response,
	next: NextFunction
): Promise<void> => {
	try {
		const parseResult = SentimentRequestSchema.safeParse(req.body)

		if (!parseResult.success) {
			const error = createCustomError("Invalid request data", 400)
			throw error
		}

		const { asset } = parseResult.data

		const prompt = `Use the research tool to find recent and accurate financial data on ${asset} for a period of one month`

		const searchedData = await dataSearch(prompt)

		const twitterData = await twitterSearch(asset)

		const analyseData = await sentimentResearch(
			searchedData,
			twitterData,
			asset
		)

		res.status(200).json({
			success: true,
			message: "Successfull.",
			data: {
				result: analyseData,
			},
		})
	} catch (error) {
		next(error)
	}
}
