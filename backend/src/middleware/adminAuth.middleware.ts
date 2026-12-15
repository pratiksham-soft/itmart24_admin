import type { NextFunction, Request, Response } from "express";
import { getAdminProfile } from "../services/adminAuth.service";

export type AuthenticatedAdminUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthenticatedAdminRequest = Request & {
  adminUser?: AuthenticatedAdminUser;
};

const getBearerToken = (authorizationHeader: string | undefined) => {
  const authorization = String(authorizationHeader ?? "");
  return authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";
};

const getRequestSessionToken = (req: Request) => {
  const bearerToken = getBearerToken(req.headers.authorization);
  if (bearerToken) {
    return bearerToken;
  }

  const queryToken =
    typeof req.query?.accessToken === "string"
      ? req.query.accessToken.trim()
      : "";

  return queryToken;
};

export const requireAdminAuth = async (
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const profile = await getAdminProfile(getRequestSessionToken(req));
    req.adminUser = profile.user;
    next();
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Authentication is required.";

    res.status(401).json({
      success: false,
      message,
    });
  }
};

// Same session lookup and identity checks, with no session cleanup or lazy DDL.
export const requireAdminReadOnlyAuth = async (
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const profile = await getAdminProfile(getRequestSessionToken(req), { readOnly: true });
    req.adminUser = profile.user;
    next();
  } catch (error: any) {
    res.status(error?.status === 503 ? 503 : 401).json({
      success: false,
      message: error?.status === 503 ? "Authentication storage is not ready." : "Authentication is required.",
    });
  }
};
