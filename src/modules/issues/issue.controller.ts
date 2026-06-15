import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import catchAsync from "../../utility/catchAsync";
import sendResponse from "../../utility/sendResponse";
import AppError from "../../utility/AppError";
import type { IssueStatus } from "../../types";
import { issueService } from "./issue.service";

const createIssue = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Unauthorized access");
  }

  const result = await issueService.createIssueIntoDb(req.body, req.user.id);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Issue created successfully",
    data: result,
  });
});

const getAllIssues = catchAsync(async (req: Request, res: Response) => {
  const result = await issueService.getAllIssuesFromDb(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Issues retrived successfully",
    data: result,
  });
});

const getSingleIssue = catchAsync(async (req: Request, res: Response) => {
  const result = await issueService.getSingleIssueFromDb(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Issue retrived successfully",
    data: result,
  });
});

const updateIssue = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Unauthorized access");
  }

  const result = await issueService.updateIssueFromDb(req.body, req.params.id, req.user);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Issue updated successfully",
    data: result,
  });
});

const updateIssueStatus = catchAsync(async (req: Request, res: Response) => {
  const { status } = req.body as { status?: IssueStatus };

  if (!status) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Status is required");
  }

  const result = await issueService.updateIssueStatusFromDb(status, req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Issue status updated successfully",
    data: result,
  });
});

const deleteIssue = catchAsync(async (req: Request, res: Response) => {
  await issueService.deleteIssueFromDb(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Issue deleted successfully",
  });
});

export const issueController = {
  createIssue,
  getAllIssues,
  getSingleIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
};
