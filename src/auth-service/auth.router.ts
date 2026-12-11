import { Router } from "express";
import {
  authHealth,
  getAllUser,
  getSession,
  login,
  logout,
  refreshToken,
  signup,
  updateProfile,
} from "./auth.controller";
import { RefreshMiddleware } from "./auth.middleware";
import {
  loginDtoSchema,
  signupDtoSchema,
  updateProfileDtoSchema,
} from "./auth.dto";
import { authMiddleware, DtoMiddleware } from "../middleware/global.middleware";

const AuthRouter = Router();

AuthRouter.get("/health", authHealth);
AuthRouter.post("/signup", DtoMiddleware(signupDtoSchema), signup);
AuthRouter.post("/login", DtoMiddleware(loginDtoSchema), login);
AuthRouter.get("/session", authMiddleware, getSession);
AuthRouter.post("/refresh-token", RefreshMiddleware, refreshToken);
AuthRouter.post("/logout", logout);
AuthRouter.put(
  "/profile",
  authMiddleware,
  DtoMiddleware(updateProfileDtoSchema),
  updateProfile,
);
AuthRouter.get("/get-users", authMiddleware, getAllUser);

export default AuthRouter;