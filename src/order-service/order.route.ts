import { Router } from "express";
import { authMiddleware } from "../middleware/global.middleware";
import { createOrder, getOrders, updateOrder } from "./order.controller";

const OrderRouter = Router();

OrderRouter.get("/", authMiddleware, getOrders);
OrderRouter.post("/create", authMiddleware, createOrder);
OrderRouter.put("/update/:orderId", authMiddleware, updateOrder);

export default OrderRouter;
