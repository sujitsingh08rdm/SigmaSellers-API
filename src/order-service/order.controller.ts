import { Request, Response } from "express";
import * as orderService from "./order.service";
import { SessionRequest } from "../auth-service/auth.interface";

export const createOrder = async (req: SessionRequest, res: Response) => {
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

  const result = await orderService.createOrder(payload);
  res.status(200).json({ ...result, success: true });
};

export const updateOrder = async (req: SessionRequest, res: Response) => {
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

  const status = req.body.status;
  const { orderId } = req.params;
  const result = await orderService.updateOrder(orderId, status);
  res.status(200).json({ ...result, success: true });
};

export const getOrders = async (req: SessionRequest, res: Response) => {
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
  const result = await orderService.getOrders(role, userId);
  res.status(200).json({ ...result, success: true });
};
