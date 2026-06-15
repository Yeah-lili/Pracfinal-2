import type { IssueStatus, IssueType } from "../../types";

export interface CreateIssuePayload {
  title: string;
  description: string;
  type: IssueType;
}

export interface UpdateIssuePayload {
  title?: string;
  description?: string;
  type?: IssueType;
}

export interface GetIssuesQuery {
  sort?: "newest" | "oldest";
  type?: IssueType;
  status?: IssueStatus;
}
