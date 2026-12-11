import { Router } from "express";
import { addToCart, deleteCart, getUserCarts, updateCartQuantity } from "./cart.controller";
import { authMiddleware } from "../middleware/global.middleware";

const CartRouter = Router();

CartRouter.post("/add", authMiddleware, addToCart);
CartRouter.put("/update/:cartId", authMiddleware, updateCartQuantity);
CartRouter.get("/", authMiddleware, getUserCarts);
CartRouter.delete("/:cartId", authMiddleware, deleteCart);

export default CartRouter;
