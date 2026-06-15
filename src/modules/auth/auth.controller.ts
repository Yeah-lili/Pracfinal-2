import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../utility/sendResponse";
import catchAsync from "../../utility/catchAsync";
import { authService } from "./auth.service";

const signup = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.signupUserIntoDb(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "User registered successfully",
    data: result,
  });
});

const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUserIntoDb(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Login successful",
    data: result,
  });
});

export const authController = {
  signup,
  login,
};
