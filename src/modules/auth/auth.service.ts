import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import { pool } from "../../db";
import config from "../../config";
import type { JwtUserPayload, PublicUser, UserRole } from "../../types";
import AppError from "../../utils/AppError";
import type { LoginPayload, SignupPayload } from "./auth.interface";

const validRoles: UserRole[] = ["contributor", "maintainer"];

const checkSignupPayload = (payload: SignupPayload) => {
  const { name, email, password, role } = payload;

  if (!name || !email || !password) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Name, email and password are required");
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Invalid email address");
  }

  if (password.length < 6) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Password must be at least 6 characters");
  }

  if (role && !validRoles.includes(role)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Role must be contributor or maintainer");
  }
};

const signupUserIntoDb = async (payload: SignupPayload) => {
  checkSignupPayload(payload);

  const { name, email, password, role } = payload;
  const hashedPassword = await bcrypt.hash(password, config.bcrypt_salt_rounds);

  const duplicateUser = await pool.query(`SELECT id FROM users WHERE email = $1`, [email]);

  if (duplicateUser.rows.length > 0) {
    throw new AppError(StatusCodes.BAD_REQUEST, "User with this email already exists");
  }

  const result = await pool.query(
    `
      INSERT INTO users(name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'contributor'))
      RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role],
  );

  return result.rows[0] as PublicUser;
};

const loginUserIntoDb = async (payload: LoginPayload) => {
  const { email, password } = payload;

  if (!email || !password) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Email and password are required");
  }

  const userData = await pool.query(
    `SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1`,
    [email],
  );

  if (userData.rows.length === 0) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid credentials");
  }

  const user = userData.rows[0] as PublicUser & { password: string };
  const isPasswordMatched = await bcrypt.compare(password, user.password);

  if (!isPasswordMatched) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid credentials");
  }

  const jwtPayload: JwtUserPayload = {
    id: user.id,
    name: user.name,
    role: user.role,
  };


const token = jwt.sign(jwtPayload, config.jwt_secret, {
  expiresIn: config.jwt_expires_in as "100d",
});

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
  };
};

export const authService = {
  signupUserIntoDb,
  loginUserIntoDb,
};
