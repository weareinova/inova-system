import { generateText, tool } from "ai"
import { exa, mainModel } from "../utils/services"
import z from "zod"
import { SearchDataRequestSchema } from "../lib/schemas"

export const dataSearch = async (
	prompt: string
): Promise<string | SearchDataRequestSchema[]> => {
	console.log("Initiating news search")
	const { text, toolResults } = await generateText({
		model: mainModel,
		prompt: prompt,
		tools: { searchTool },
	})

	const result = toolResults[0]

	if (toolResults.length > 0 && result.toolName == "searchTool") {
		console.log("News search complete")
		return result.output as SearchDataRequestSchema[]
	}

	return text
}

const searchTool = tool({
	description: "Search the web for financial data",
	inputSchema: z.object({
		query: z.string().min(1),
	}),
	execute: async ({ query }) => {
		const { results } = await exa.search(query, { numResults: 10 })

		return results.map((r) => ({
			title: r.title,
			url: r.url,
			snippet: r.text,
			publishedDate: r.publishedDate
		}))
	},
})
