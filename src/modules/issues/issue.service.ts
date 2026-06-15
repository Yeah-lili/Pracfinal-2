import { StatusCodes } from "http-status-codes";
import { pool } from "../../db";
import type { IssueRow, IssueStatus, IssueType, IssueWithReporter, JwtUserPayload, ReporterInfo } from "../../types";
import AppError from "../../utility/AppError";
import type { CreateIssuePayload, GetIssuesQuery, UpdateIssuePayload } from "./issue.interface";

type SqlValue = string | number | number[];

const validTypes: IssueType[] = ["bug", "feature_request"];
const validStatuses: IssueStatus[] = ["open", "in_progress", "resolved"];

const validateCreateIssue = (payload: CreateIssuePayload) => {
  const { title, description, type } = payload;

  if (!title || title.length > 150) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Title is required and must be 150 characters or less");
  }

  if (!description || description.length < 20) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Description is required and must be at least 20 characters");
  }

  if (!validTypes.includes(type)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Type must be bug or feature_request");
  }
};

const getReporterById = async (id: number): Promise<ReporterInfo> => {
  const result = await pool.query(
    `SELECT id, name, role FROM users WHERE id = $1`,
    [id],
  );

  if (result.rows.length === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "Reporter not found");
  }

  return result.rows[0] as ReporterInfo;
};

const createIssueIntoDb = async (payload: CreateIssuePayload, reporterId: number) => {
  validateCreateIssue(payload);

  const { title, description, type } = payload;

  const result = await pool.query(
    `
      INSERT INTO issues(title, description, type, reporter_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, title, description, type, status, reporter_id, created_at, updated_at
    `,
    [title, description, type, reporterId],
  );

  return result.rows[0] as IssueRow;
};

const getAllIssuesFromDb = async (query: GetIssuesQuery) => {
  const conditions: string[] = [];
  const values: SqlValue[] = [];

  if (query.type) {
    if (!validTypes.includes(query.type)) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Invalid type filter");
    }
    values.push(query.type);
    conditions.push(`type = $${values.length}`);
  }

  if (query.status) {
    if (!validStatuses.includes(query.status)) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Invalid status filter");
    }
    values.push(query.status);
    conditions.push(`status = $${values.length}`);
  }

  const sort = query.sort === "oldest" ? "ASC" : "DESC";
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const issuesResult = await pool.query(
    `SELECT id, title, description, type, status, reporter_id, created_at, updated_at FROM issues ${whereClause} ORDER BY created_at ${sort}`,
    values,
  );

  const issues = issuesResult.rows as IssueRow[];
  const reporterIds = [...new Set(issues.map((issue) => issue.reporter_id))];

  if (reporterIds.length === 0) {
    return [];
  }

  const reportersResult = await pool.query(
    `SELECT id, name, role FROM users WHERE id = ANY($1::int[])`,
    [reporterIds],
  );

  const reporters = reportersResult.rows as ReporterInfo[];

  return issues.map((issue): IssueWithReporter => {
    const reporter = reporters.find((item) => item.id === issue.reporter_id);

    return {
      id: issue.id,
      title: issue.title,
      description: issue.description,
      type: issue.type,
      status: issue.status,
      reporter: reporter || {
        id: issue.reporter_id,
        name: "Unknown reporter",
        role: "contributor",
      },
      created_at: issue.created_at,
      updated_at: issue.updated_at,
    };
  });
};

const getSingleIssueFromDb = async (id: string) => {
  const issueResult = await pool.query(
    `SELECT id, title, description, type, status, reporter_id, created_at, updated_at FROM issues WHERE id = $1`,
    [id],
  );

  if (issueResult.rows.length === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
  }

  const issue = issueResult.rows[0] as IssueRow;
  const reporter = await getReporterById(issue.reporter_id);

  const data: IssueWithReporter = {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    type: issue.type,
    status: issue.status,
    reporter,
    created_at: issue.created_at,
    updated_at: issue.updated_at,
  };

  return data;
};

const updateIssueFromDb = async (payload: UpdateIssuePayload, id: string, user: JwtUserPayload) => {
  const issueResult = await pool.query(
    `SELECT id, title, description, type, status, reporter_id, created_at, updated_at FROM issues WHERE id = $1`,
    [id],
  );

  if (issueResult.rows.length === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
  }

  const issue = issueResult.rows[0] as IssueRow;
  const isMaintainer = user.role === "maintainer";
  const isOwner = issue.reporter_id === user.id;

  if (!isMaintainer && !isOwner) {
    throw new AppError(StatusCodes.FORBIDDEN, "You can update only your own issue");
  }

  if (!isMaintainer && issue.status !== "open") {
    throw new AppError(StatusCodes.CONFLICT, "Contributors can update only open issues");
  }

  if (payload.title !== undefined && (!payload.title || payload.title.length > 150)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Title must be 150 characters or less");
  }

  if (payload.description !== undefined && payload.description.length < 20) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Description must be at least 20 characters");
  }

  if (payload.type !== undefined && !validTypes.includes(payload.type)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Type must be bug or feature_request");
  }

  const result = await pool.query(
    `
      UPDATE issues
      SET title = COALESCE($1, title),
          description = COALESCE($2, description),
          type = COALESCE($3, type),
          updated_at = NOW()
      WHERE id = $4
      RETURNING id, title, description, type, status, reporter_id, created_at, updated_at
    `,
    [payload.title, payload.description, payload.type, id],
  );

  return result.rows[0] as IssueRow;
};

const updateIssueStatusFromDb = async (status: IssueStatus, id: string) => {
  if (!validStatuses.includes(status)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Status must be open, in_progress or resolved");
  }

  const result = await pool.query(
    `
      UPDATE issues
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, title, description, type, status, reporter_id, created_at, updated_at
    `,
    [status, id],
  );

  if (result.rows.length === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
  }

  return result.rows[0] as IssueRow;
};

const deleteIssueFromDb = async (id: string) => {
  const result = await pool.query(
    `DELETE FROM issues WHERE id = $1 RETURNING id`,
    [id],
  );

  if (result.rows.length === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
  }

  return result.rows[0] as { id: number };
};

export const issueService = {
  createIssueIntoDb,
  getAllIssuesFromDb,
  getSingleIssueFromDb,
  updateIssueFromDb,
  updateIssueStatusFromDb,
  deleteIssueFromDb,
};
