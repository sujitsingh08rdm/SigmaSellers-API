import { NextFunction, Response } from "express";
import * as authService from "./auth.service";
import { SessionRequest } from "./auth.interface";

// A refresh token is accepted only when it matches the current database token
// and its seven-day expiry has not passed.
export const RefreshMiddleware = async (
  req: SessionRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      res.status(401).json({ message: "Refresh session not found" });
      return;
    }

    const user = await authService.findUserByRefreshToken(token);
    if (!user) {
      res
        .status(401)
        .json({ message: "Refresh session expired. Please login again." });
      return;
    }

    req.session = {
      id: user._id,
      name: user.name,
      email: user.email,
    };

    next();
  } catch {
    res.status(401).json({ message: "Unable to refresh session" });
  }
};
