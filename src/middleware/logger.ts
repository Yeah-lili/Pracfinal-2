import fs from "fs";
import type { NextFunction, Request, Response } from "express";

const logger = (req: Request, res: Response, next: NextFunction) => {
  const log = `Method --> ${req.method} -> Time --> ${new Date().toISOString()} -> URL --> ${req.url}\n`;

  if (process.env.NODE_ENV !== "production") {
    fs.appendFile("logger.txt", log, () => undefined);
  }

  next();
};

export default logger;
