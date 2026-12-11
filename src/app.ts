import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import AuthRouter from "./auth-service/auth.router";
import ProductRouter from "./product-service/product.route";
import CartRouter from "./cart-service/cart.router";
import OrderRouter from "./order-service/order.route";
import PaymentRouter from "./payment-service/payment.route";

const app = express();

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Credentials must be enabled on both sides for HTTP-only cookies.
app.use(
  cors({
    origin: process.env.CLIENT,
    credentials: true,
  }),
);

/* ------Routes------- */

app.get("/health", (_req: Request, res: Response) =>
  res.status(200).json({
    success: true,
    message: "Sigma Sellers service is running successfully",
    service: "Sigma Sellers",
    timestamp: new Date().toISOString(),
  }),
);

app.use("/auth", AuthRouter);
app.use("/product", ProductRouter);
app.use("/cart", CartRouter);
app.use("/order", OrderRouter);
app.use("/payment", PaymentRouter);

// Image route
app.use("/images", express.static("uploads"));

/* ------Routes------- */

const startServer = async () => {
  try {
    await mongoose.connect(process.env.DB!);
    console.log("MongoDB connected");

    app.listen(Number(process.env.PORT), () => {
      console.log(`Server is running on port ${process.env.PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
    process.exit(1);
  }
};

void startServer();
