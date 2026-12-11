import { Router } from "express";
import { authMiddleware } from "../middleware/global.middleware";
import {
  createPayment,
  createRazorpayOrder,
  createRazorpayOrderWebhook,
  getPayments,
} from "./payment.controller";

const PaymentRouter = Router();

PaymentRouter.get("/", authMiddleware, getPayments);
PaymentRouter.post("/create", authMiddleware, createPayment);
PaymentRouter.post(
  "/razorpay/order/create",
  authMiddleware,
  createRazorpayOrder,
);
PaymentRouter.post("/razorpay/webhook", createRazorpayOrderWebhook);

export default PaymentRouter;
