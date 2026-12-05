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
      role: user.role,
    };

    next();
  } catch {
    res.status(401).json({ message: "Unable to refresh session" });
  }
};

// export const RefreshMiddleware = async (
//   req: SessionRequest,
//   res: Response,
//   next: NextFunction,
// ) => {
//   try {
//     const token = req.cookies?.refreshToken;

//     if (!token) {
//       console.log("Refresh cookie is missing");
//       res.status(401).json({ message: "Refresh session not found" });
//       return;
//     }

//     const user = await authService.findUserByRefreshToken(token);

//     if (!user) {
//       const existingUser = await authService.findUserByStoredToken(token);

//       console.log({
//         cookieExists: true,
//         tokenMatchesDatabase: Boolean(existingUser),
//         expiry: existingUser?.refreshTokenExpiresAt,
//         currentTime: new Date(),
//       });

//       res.status(401).json({
//         message: "Refresh session expired. Please login again.",
//       });
//       return;
//     }

//     req.session = {
//       id: user._id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//     };

//     next();
//   } catch (error) {
//     console.error("Refresh middleware error:", error);
//     res.status(401).json({ message: "Unable to refresh session" });
//   }
// };
