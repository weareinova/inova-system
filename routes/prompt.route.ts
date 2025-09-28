import { Router } from "express";
import { getSentiment } from "../controllers/prompt.controller";


const promptRouter = Router()

// Path: /api/v1/prompt
promptRouter.post("/get-sentiment", getSentiment)

export default promptRouter