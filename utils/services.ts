import { google } from "@ai-sdk/google"
import { Exa } from "exa-js"
import { EXA_API_KEY } from "../config/env.js"

export interface CustomError extends Error {
	statusCode?: number
	code?: number
	message: string
	name: string
}

export const mainModel = google("gemini-2.0-flash")

export const exa = new Exa(EXA_API_KEY)