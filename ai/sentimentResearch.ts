import axios from "axios"
import { SearchDataRequestSchema, TimeSeriesStockData } from "../lib/schemas"
import { ALPHA_VANTAGE_API_KEY } from "../config/env.js"
import { CustomError } from "../utils/services"
import { createCustomError } from "../utils/helpers"
import { sentimentAnalysis } from "../utils/sentimentAnalyser/sentimentAnalyser"

const getTimeSeriesStockData = async (asset: string) => {
	try {
		const res = await axios.get("https://www.alphavantage.co/query", {
			params: {
				function: "TIME_SERIES_DAILY",
				symbol: asset,
				outputsize: "compact",
				apikey: ALPHA_VANTAGE_API_KEY,
			},
		})

		return res.data as TimeSeriesStockData
	} catch (err) {
		const error = err as CustomError
		console.error("Alpha Vantage Error", error.message)
		const newError = createCustomError(error.message, error.statusCode)
		throw newError
	}
}

export const sentimentResearch = async (
	searchedData: SearchDataRequestSchema[] | string,
	asset: string
) => {
	if (typeof searchedData === "string") {
		console.log("Got text response", searchedData)
		return searchedData
	}

	const tsStockData = await getTimeSeriesStockData(asset)

	const { "Meta Data": metaData, "Time Series (Daily)": daySeries } =
		tsStockData

	// For the first 31 entries to represent one month
	const limitedSeries = Object.entries(daySeries)
		.slice(0, 31)
		.map(([date, values]) => ({
			date,
			open: parseFloat(values["1. open"]),
			high: parseFloat(values["2. high"]),
			low: parseFloat(values["3. low"]),
			close: parseFloat(values["4. close"]),
			volume: parseInt(values["5. volume"]),
		}))

	const report = await sentimentAnalysis({
		asset,
		searchedData,
		metaData,
		limitedSeries,
	})

    return report
}
