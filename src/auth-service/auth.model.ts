import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import { AuthModelInterface } from "./auth.interface";

const schema = new Schema<AuthModelInterface>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: { type: String, default: "user", enum: ["user", "admin"] },
    password: { type: String, required: true },
    refreshToken: { type: String, default: null },
    refreshTokenExpiresAt: { type: Date, default: null },

    address: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      country: { type: String, default: "" },
      pincode: { type: String, default: "" },
    },
    contactNo: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

// Hash password only when modified.
schema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

const AuthModel = model<AuthModelInterface>("Auth", schema);

export default AuthModel;
