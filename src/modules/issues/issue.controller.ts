import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import AppError from "../../utils/AppError";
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
  const id = req.params.id as string;
  const result = await issueService.getSingleIssueFromDb(id);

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
  const id = req.params.id as string;
  const result = await issueService.updateIssueFromDb(req.body, id, req.user);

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
  const id = req.params.id as string;
  const result = await issueService.updateIssueStatusFromDb(status, id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Issue status updated successfully",
    data: result,
  });
});

const deleteIssue = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  await issueService.deleteIssueFromDb(id);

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
