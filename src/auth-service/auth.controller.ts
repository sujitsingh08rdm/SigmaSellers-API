import { CookieOptions, Request, Response } from "express";
import * as authService from "./auth.service";
import { SessionRequest } from "./auth.interface";

const isProduction = process.env.NODE_ENV === "production";

// Tokens are HTTP-only: frontend JavaScript cannot read them.
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
};

const setAuthCookies = (
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
) => {
  res.cookie("accessToken", tokens.accessToken, {
    ...cookieOptions,
    maxAge: authService.getAccessTokenSeconds() * 1000,
  });
  res.cookie("refreshToken", tokens.refreshToken, {
    ...cookieOptions,
    maxAge: authService.getRefreshTokenMilliseconds(),
  });
};

const clearAuthCookies = (res: Response) => {
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
};

export const signup = async (req: Request, res: Response) => {
  try {
    await authService.signup(req.body);
    res.status(201).json({ message: "Signup successful", success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create account";
    res
      .status(message.includes("already exists") ? 409 : 400)
      .json({ message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.login(req.body);
    setAuthCookies(res, result);
    // Never send access or refresh tokens in the response body.
    res.json({ message: "Login successful", user: result.user, success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to login";
    res.status(401).json({ message });
  }
};

export const updateProfile = async (req: SessionRequest, res: Response) => {
  try {
    if (!req.session?.id) {
      res.status(401).json({ message: "Unauthenticated" });
      return;
    }

    const user = await authService.updateProfile(
      req.session.id.toString(),
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update profile";

    res.status(message === "User not found" ? 404 : 400).json({
      success: false,
      message,
    });
  }
};

export const getSession = async (req: SessionRequest, res: Response) => {
  try {
    if (!req.session?.id) {
      res.status(401).json({ message: "Unauthenticated" });
      return;
    }

    const user = await authService.getUserProfile(req.session.id.toString());

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Unable to retrieve session",
    });
  }
};

export const refreshToken = async (req: SessionRequest, res: Response) => {
  try {
    if (!req.session) {
      res.status(401).json({ message: "Refresh session not found" });
      return;
    }

    const result = await authService.refreshSession(req.session);
    setAuthCookies(res, result);
    res.json({ message: "Session refreshed", user: result.user });
  } catch {
    clearAuthCookies(res);
    res
      .status(401)
      .json({ message: "Unable to refresh session. Please login again." });
  }
};

export const logout = async (req: Request, res: Response) => {
  await authService.revokeRefreshToken(req.cookies?.refreshToken);
  clearAuthCookies(res);
  res.json({ message: "Logged out successfully" });
};

export const authHealth = (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Auth service is running successfully",
    service: "Auth",
    timestamp: new Date().toISOString(),
  });
};

export const getAllUser = async (req: SessionRequest, res: Response) => {
  try {
    const userId = req.session?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }
    const role = req.session?.role;
    if (!role) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }
    const users = await authService.getAllUser();
    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve session",
    });
  }
};
