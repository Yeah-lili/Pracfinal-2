import type { ErrorRequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "../utility/AppError";

const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const statusCode = err instanceof AppError ? err.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
  const message = err instanceof Error ? err.message : "Internal Server Error";
  const errors = err instanceof AppError ? err.errors : err;

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

export default globalErrorHandler;
