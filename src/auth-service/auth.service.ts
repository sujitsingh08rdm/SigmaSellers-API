import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import AuthModel from "./auth.model";
import type { LoginDto, SignupDto } from "./auth.dto";
import type { SessionPayloadInterface } from "./auth.interface";

const ACCESS_TOKEN_SECONDS = 15 * 60;
const REFRESH_TOKEN_MILLISECONDS = 7 * 24 * 60 * 60 * 1000;

const createAccessToken = (user: SessionPayloadInterface) => {
  return jwt.sign(
    {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.AUTH_SECRET!,
    { expiresIn: ACCESS_TOKEN_SECONDS },
  );
};

const createRefreshToken = () => randomUUID();

const toSession = (
  user: InstanceType<typeof AuthModel>,
): SessionPayloadInterface => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

export const signup = async (body: SignupDto) => {
  const existingUser = await AuthModel.findOne({ email: body.email });
  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  await AuthModel.create(body);
  return { message: "Account created successfully" };
};

export const login = async (body: LoginDto) => {
  const user = await AuthModel.findOne({ email: body.email });
  if (!user || !(await bcrypt.compare(body.password, user.password))) {
    throw new Error("Invalid email or password");
  }

  return issueTokens(user);
};

/** Rotates the access and refresh tokens together on every successful refresh. */
export const refreshSession = async (user: SessionPayloadInterface) => {
  const dbUser = await AuthModel.findById(user.id);
  if (!dbUser) throw new Error("User not found");
  return issueTokens(dbUser);
};

const issueTokens = async (user: InstanceType<typeof AuthModel>) => {
  const accessToken = createAccessToken(toSession(user));
  const refreshToken = createRefreshToken();

  user.refreshToken = refreshToken;
  user.refreshTokenExpiresAt = new Date(
    Date.now() + REFRESH_TOKEN_MILLISECONDS,
  );
  await user.save();

  return { accessToken, refreshToken, user: toSession(user) };
};

export const findUserByRefreshToken = async (refreshToken: string) => {
  const user = await AuthModel.findOne({
    refreshToken,
    refreshTokenExpiresAt: { $gt: new Date() },
  });

  return user;
};

export const revokeRefreshToken = async (refreshToken?: string) => {
  if (!refreshToken) return;
  await AuthModel.updateOne(
    { refreshToken },
    { $set: { refreshToken: null, refreshTokenExpiresAt: null } },
  );
};

export const getUserFromAccessToken = (token: string) => {
  const payload = jwt.verify(token, process.env.AUTH_SECRET!) as jwt.JwtPayload;
  return {
    id: String(payload.id),
    name: String(payload.name),
    email: String(payload.email),
    role: String(payload.role),
  };
};

export const getRefreshTokenMilliseconds = () => REFRESH_TOKEN_MILLISECONDS;
export const getAccessTokenSeconds = () => ACCESS_TOKEN_SECONDS;
