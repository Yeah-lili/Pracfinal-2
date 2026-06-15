export const USER_ROLE = {
  contributor: "contributor",
  maintainer: "maintainer",
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];
export type IssueType = "bug" | "feature_request";
export type IssueStatus = "open" | "in_progress" | "resolved";

export interface JwtUserPayload {
  id: number;
  name: string;
  role: UserRole;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface ReporterInfo {
  id: number;
  name: string;
  role: UserRole;
}

export interface IssueRow {
  id: number;
  title: string;
  description: string;
  type: IssueType;
  status: IssueStatus;
  reporter_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface IssueWithReporter extends Omit<IssueRow, "reporter_id"> {
  reporter: ReporterInfo;
}
