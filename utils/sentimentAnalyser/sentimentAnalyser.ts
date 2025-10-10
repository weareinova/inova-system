import { generateObject, generateText } from "ai"
import {
	AnalysisVariables,
	SearchDataRequestSchema,
	StockMetrics,
} from "../../lib/schemas"
import { mainModel } from "../services"
import z from "zod"

export const sentimentAnalysis = async (
	data: AnalysisVariables
): Promise<StockMetrics> => {
	try {
		const firstClose = data.limitedSeries[data.limitedSeries.length - 1]?.close
		const lastClose = data.limitedSeries[0]?.close
		const percentageChange =
			firstClose && lastClose
				? ((lastClose - firstClose) / firstClose) * 100
				: 0

		const schema = z.object({
			asset: z.string(),
			symbol: z.string(),
			duration: z.string(),
			percentageChange: z.preprocess((v) => Number(v), z.number()),
			trendSeries: z.array(
				z.object({
					date: z.string(),
					close: z.preprocess((v) => Number(v), z.number()),
				})
			),
			marketMood: z.enum(["Bullish", "Bearish", "Neutral"]),
		})

		const { object: metrics } = await generateObject({
			model: mainModel,
			schema,
			prompt: `
				You are a financial analysis assistant.

				Inputs:
				- Asset identifier: ${data.asset}
				- Pre-computed percentage change (from oldest to newest close): ${percentageChange.toFixed(
					2
				)}%
				- Relevant news headlines: ${JSON.stringify(
					data.searchedData.map((d) => ({
						title: d.title,
						url: d.url,
						publishedDate: d.publishedDate,
					})),
					null,
					2
				)}
				- Historical daily stock data (last 31 days): ${JSON.stringify(
					data.limitedSeries.map((d) => ({
						date: d.date,
						close: d.close,
					})),
					null,
					2
				)}

				Your tasks:
				1. Use the stock data and provided percentage change to confirm the overall trend.
				2. Decide the overall market mood:
				   - "Bullish" if sentiment + prices mostly rise
				   - "Bearish" if sentiment + prices mostly fall
				   - "Neutral" if mixed
				3. Return ONLY valid JSON matching the schema. No extra text.

				Schema reminder:
				{
				  asset: string,
				  symbol: string,
				  duration: string,
				  percentageChange: number,
				  trendSeries: [{ date: string, close: number }],
				  marketMood: "Bullish" | "Bearish" | "Neutral"
				}
			`,
		})

		return metrics
	} catch (err) {
		console.error("Sentiment analysis failed", err)

		return {
			asset: data.asset,
			symbol: data.metaData["2. Symbol"] ?? "",
			duration: "Past 31 days",
			percentageChange: 0,
			trendSeries: data.limitedSeries.map((d) => ({
				date: d.date,
				close: d.close,
			})),
			marketMood: "Neutral",
		}
	}
}

export const sentimentReport = async (
	metrics: StockMetrics,
	searchedData: SearchDataRequestSchema[],
	twitterData: any[]
) => {
	const { text } = await generateText({
		model: mainModel,
		prompt: `You are a financial analyst. You are given the following structured metrics about an asset's performance ${JSON.stringify(
			metrics
		)},
				 a set of related news headlines ${JSON.stringify(
						searchedData
					)} and a set of related twitter data ${JSON.stringify(twitterData)}.

				 Write a concise executive summary (at least 2, but not more than 3 short paragraphs max) that explains:
					- The overall price trend and percentage change over the last 31 days.
					- The prevailing market mood (bullish, bearish, or neutral).
					- Key news headlines that influenced sentiment.

				 Be clear, factual, and avoid jargon. Target audience: investors who want quick insights.
`,
	})

	return text
}
