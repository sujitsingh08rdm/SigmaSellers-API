import { NextFunction, Request, Response } from "express";
import { z, ZodType } from "zod";
import { SessionRequest } from "../auth-service/auth.interface";
import jwt from "jsonwebtoken";
import multer from "multer";

// Validate request bodies before they reach the controller.
export const DtoMiddleware =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      const firstError = result.error.issues[0]?.message;

      res.status(400).json({
        success: false,
        message: firstError || "Please check the submitted fields",
        errors,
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
      role: payload.role,
    };
    next();
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({ message: error.message });
    }
  }
};

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const upload = multer({ storage });
