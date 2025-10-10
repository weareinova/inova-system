import { config } from "dotenv"

config({ path: ".env.development.local" })

export const {
	PORT,
	EXA_API_KEY,
	GOOGLE_GENERATIVE_AI_API_KEY,
	ALPHA_VANTAGE_API_KEY,
	TWITTER_BEARER_TOKEN,
} = process.env
