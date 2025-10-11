import { PORT } from "./config/env.js"
import cors from "cors"
import express from "express"
import errorMiddleware from "./middleware/error.middleware.js"
import promptRouter from "./routes/prompt.route.js"

const app = express()

app.use(
	cors({
		origin: "https://inova-frontend-one.vercel.app/", // "http://localhost:5173" // your frontend URL
		methods: ["GET", "POST", "PUT", "DELETE"],
		credentials: true,
	})
)

app.use(express.json())
app.use(express.urlencoded({ extended: false }))

// routes
app.use("/api/v1/prompt", promptRouter)

app.get("/", (req, res) => {
	res.send("Welcome to the Agent of Shield API")
})

app.use(errorMiddleware)

app.listen(PORT, () => {
	console.log(`Agent of Shield API is running live on http://localhost:${PORT}`)
})
