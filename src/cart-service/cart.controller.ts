import { Request, Response } from "express";
import { SessionRequest } from "../auth-service/auth.interface";
import * as cartService from "./cart.service";

export const addToCart = async (req: SessionRequest, res: Response) => {
  const userId = req.session?.id;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized", success: false });
    return;
  }
  const productId = req.body.productId;
  if (!productId) {
    res.status(401).json({ message: "Unauthorized", success: false });
    return;
  }

  const result = await cartService.addToCart(
    userId.toString(),
    productId.toString(),
  );
  res.status(200).json({ ...result, success: true });
};

export const updateCartQuantity = async (
  req: SessionRequest,
  res: Response,
) => {
  const userId = req.session?.id;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized", success: false });
    return;
  }
  const { cartId } = req.params;
  const { quantity } = req.body;
  if (quantity < 0) {
    res
      .status(401)
      .json({ message: "Cart Quantity cannot be negative", success: false });
    return;
  }
  const result = await cartService.updateCartQuantity(
    cartId.toString(),
    quantity,
  );
  res.status(200).json({ ...result, success: true });
};

export const getUserCarts = async (req: SessionRequest, res: Response) => {
  const userId = req.session?.id;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized", success: false });
    return;
  }
  const { count } = req.query;

  if (count) {
    const result = await cartService.getUserCartsQuantity(userId.toString());
    res.status(200).json({ ...result, success: true });
    return;
  }

  const result = await cartService.getUserCarts(userId.toString());
  res.status(200).json({ ...result, success: true });
};

export const deleteCart = async (req: SessionRequest, res: Response) => {
  const userId = req.session?.id;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized", success: false });
    return;
  }
  const { cartId } = req.params;
  if (!cartId) {
    res.status(401).json({ message: "Not Cart ID Producted", success: false });
    return;
  }
  const result = await cartService.deleteCart(cartId.toString());
  res.status(200).json({ ...result, success: true });
};
