import { Response } from "express";
import * as paymentService from "./payment.service";
import { SessionRequest } from "../auth-service/auth.interface";
import fs, { writeFileSync } from "fs";
import crypto from "crypto";
import { createOrder } from "../order-service/order.service";
import moment from "moment";
import path from "path";
import { clearUserCart } from "../cart-service/cart.service";
import Payment from "./payment.model";
import { updateProductStock } from "../product-service/product.service";
const root = process.cwd();

const createLog = (error: any) => {
  if (error instanceof Error) {
    const dateTime = moment().format("YYYY-MM-DD_HH-mm-ss-A");
    const filePath = path.join(
      root,
      "logs",
      `${dateTime}-payment-service-ERR-LOG.txt`,
    );
    fs.writeFileSync(filePath, error.message);
    return false;
  }
};

export const createPayment = async (req: SessionRequest, res: Response) => {
  try {
    const userId = req.session?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }
    const role = req.session?.role;
    if (role !== "admin") {
      res.status(401).json({ message: "No Access given", success: false });
      return;
    }

    const payload = req.body;
    payload.user = userId;

    const result = await paymentService.createPayment(payload);
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const getPayments = async (req: SessionRequest, res: Response) => {
  try {
    const userId = req.session?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }
    const role = req.session?.role;
    if (role !== "admin") {
      res.status(401).json({ message: "No Access given", success: false });
      return;
    }
    const result = await paymentService.getPayments();
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const createRazorpayOrder = async (
  req: SessionRequest,
  res: Response,
) => {
  try {
    const userId = req.session?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }
    const { amount } = req.body;
    const result = await paymentService.createRazorpayOrder(amount);
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const createRazorpayOrderWebhook = async (
  req: SessionRequest,
  res: Response,
) => {
  try {
    const signature = req.header("x-razorpay-signature");
    if (!signature) {
      res
        .status(400)
        .json({ success: false, message: "Webhook signature not found" });
      return;
    }

    const body = req.body;
    const mySignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(JSON.stringify(body))
      .digest("hex");

    if (signature !== mySignature) {
      res.status(400).json({ success: false, message: "signature mismatch" });
      return;
    }

    writeFileSync("test.json", JSON.stringify(body, null, 2));

    if (body.event === "payment.authorized" && process.env.NODE_ENV === "dev") {
      try {
        const user = body.payload.payment.entity.notes.user;
        const grossTotal = body.payload.payment.entity.amount / 100;
        const orderPayload = JSON.parse(
          body.payload.payment.entity.notes.orders,
        );
        const paymentId = body.payload.payment.entity.id;

        if (await Payment.exists({ paymentId })) {
          res.status(200).json({ success: true });
          return;
        }

        const purchasedProducts = orderPayload.products;
        const qtn = orderPayload.quantities;
        const stk = orderPayload.stocks;

        const isOutOfStock = qtn.some(
          (quantity: number, index: number) => quantity > stk[index],
        );

        if (isOutOfStock) {
          res.status(400).json({
            message: "Failed to Create Order, Quantity is more then stocks",
            success: false,
          });
          return;
        }

        orderPayload.user = user;
        orderPayload.paymentId = paymentId;
        orderPayload.grossTotal = grossTotal;

        const { order } = await createOrder(orderPayload);
        if (!order._id) {
          res
            .status(424)
            .json({ message: "Failed to Create Order", success: false });
          return;
        }

        const { tax, fee, status, currency, method } =
          body.payload.payment.entity;

        const paymentPayload = {
          order: order._id,
          user,
          paymentId,
          vendor: "razorpay",
          tax,
          fee,
          status,
          currency,
          amount: grossTotal,
          method,
        };

        for (let i = 0; i < qtn.length; i++) {
          const left = stk[i] - qtn[i];
          const productId = purchasedProducts[i];
          await updateProductStock(productId, { stocks: left });
        }

        await paymentService.createPayment(paymentPayload);

        await clearUserCart(user);
      } catch (error) {
        createLog(error);
        throw error;
      }
    }

    if (body.event === "payment.captured") {
      try {
        const user = body.payload.payment.entity.notes.user;
        const grossTotal = body.payload.payment.entity.amount / 100;
        const orderPayload = JSON.parse(
          body.payload.payment.entity.notes.orders,
        );
        const paymentId = body.payload.payment.entity.id;

        if (await Payment.exists({ paymentId })) {
          res.status(200).json({ success: true });
          return;
        }

        orderPayload.user = user;
        orderPayload.paymentId = paymentId;
        orderPayload.grossTotal = grossTotal;

        const { order } = await createOrder(orderPayload);
        if (!order._id) {
          res
            .status(424)
            .json({ message: "Failed to Create Order", success: false });
          return;
        }

        const paymentPayload = {
          order: order._id,
          user,
          paymentId,
          vendor: "razorpay",
        };

        await paymentService.createPayment(paymentPayload);

        await clearUserCart(user);
      } catch (error) {
        createLog(error);
        throw error;
      }
    }

    if (body.event === "payment.failed") {
      console.log("Payment failed");
    }

    res.status(200).json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};
