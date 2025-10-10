export interface SearchDataRequestSchema {
	title: string
	url: string
	snippet: string
	publishedDate: string | undefined
}

export interface TimeSeriesStockData {
	"Meta Data": {
		"1. Information": string
		"2. Symbol": string
		"3. Last Refreshed": string
		"4. Output Size": string
		"5. Time Zone": string
	}

	"Time Series (Daily)": {
		[date: string]: {
			"1. open": string
			"2. high": string
			"3. low": string
			"4. close": string
			"5. volume": string
		}
	}
}

export interface AnalysisVariables {
	asset: string
	searchedData: SearchDataRequestSchema[]
	metaData: TimeSeriesStockData["Meta Data"]
	limitedSeries: {
		date: string
		open: number
		high: number
		low: number
		close: number
		volume: number
	}[]
}

export interface StockMetrics {
	asset: string
	symbol: string
	duration: string // e.g. "Past 31 days"
	percentageChange: number // e.g. -3.5 (negative = drop, positive = rise)
	trendSeries: { date: string; close: number }[]
	marketMood: "Bullish" | "Bearish" | "Neutral"
}

