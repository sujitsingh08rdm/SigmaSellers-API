import { Router } from "express";
import {
  authHealth,
  getSession,
  login,
  logout,
  refreshToken,
  signup,
} from "./auth.controller";
import { RefreshMiddleware } from "./auth.middleware";
import { loginDtoSchema, signupDtoSchema } from "./auth.dto";
import { DtoMiddleware } from "../middleware/global.middleware";

const AuthRouter = Router();

AuthRouter.get("/health", authHealth);
AuthRouter.post("/signup", DtoMiddleware(signupDtoSchema), signup);
AuthRouter.post("/login", DtoMiddleware(loginDtoSchema), login);
AuthRouter.get("/session", getSession);
AuthRouter.post("/refresh-token", RefreshMiddleware, refreshToken);
AuthRouter.post("/logout", logout);

export default AuthRouter;
