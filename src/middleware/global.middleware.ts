import { NextFunction, Request, Response } from "express";
import { z, ZodType } from "zod";
import { SessionRequest } from "../auth-service/auth.interface";
import jwt from "jsonwebtoken";

// Validate request bodies before they reach the controller.
export const DtoMiddleware =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Please check the submitted fields",
        errors: z.flattenError(result.error).fieldErrors,
      });
      return;
    }

    req.body = result.data;
    next();
  };

// Auth Middleware
export const authMiddleware = async (
  req: SessionRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      throw new Error("Unauthorized");
    }

    const payload = jwt.verify(
      token,
      process.env.AUTH_SECRET!,
    ) as jwt.JwtPayload;

    req.session = {
      id: payload.id,
      email: payload.email,
      name: payload.name,
    };
    next();
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({ message: error.message });
    }
  }
};
