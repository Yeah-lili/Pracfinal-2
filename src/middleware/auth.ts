import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import config from "../config";
import { pool } from "../db";
import type { JwtUserPayload, UserRole } from "../types";
import AppError from "../utility/AppError";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;

      if (!token) {
        throw new AppError(StatusCodes.UNAUTHORIZED, "Missing authorization token");
      }

      const decoded = jwt.verify(token, config.jwt_secret) as JwtUserPayload;

      const userData = await pool.query(
        `SELECT id, name, role FROM users WHERE id = $1`,
        [decoded.id],
      );

      if (userData.rows.length === 0) {
        throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid authorization token");
      }

      const user = userData.rows[0] as JwtUserPayload;

      if (roles.length && !roles.includes(user.role)) {
        throw new AppError(StatusCodes.FORBIDDEN, "Forbidden: insufficient permission");
      }

      req.user = {
        id: user.id,
        name: user.name,
        role: user.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
