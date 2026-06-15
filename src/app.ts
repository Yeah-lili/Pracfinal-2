import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import config from "./config";
import logger from "./middleware/logger";
import globalErrorHandler from "./middleware/globalErrorHandler";
import { authRoute } from "./modules/auth/auth.route";
import { issueRoute } from "./modules/issues/issue.route";

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use(
  cors({
    origin: config.cors_origin === "*" ? "*" : config.cors_origin.split(","),
  }),
);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "DevPulse API is running",
    data: {
      project: "DevPulse",
      author: "Khalili",
    },
  });
});

app.use("/api/auth", authRoute);
app.use("/api/issues", issueRoute);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    errors: `${req.method} ${req.originalUrl} does not exist`,
  });
});

app.use(globalErrorHandler);

export default app;
