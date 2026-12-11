import { Request } from "express";
import { Document, Types } from "mongoose";

export interface AddressInterface {
  street: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface AuthModelInterface extends Document {
  name: string;
  email: string;
  password: string;
  role?: string;

  contactNo: string;
  address: AddressInterface;

  refreshToken: string | null;
  refreshTokenExpiresAt: Date | null;
}

export interface SessionPayloadInterface {
  id: string | Types.ObjectId;
  name: string;
  email: string;
  role: string | undefined;
}

export interface UserResponseInterface {
  id: string;
  name: string;
  email: string;
  role: string;
  contactNo: string;
  address: AddressInterface;
}

export interface SessionRequest extends Request {
  session?: SessionPayloadInterface;
}
