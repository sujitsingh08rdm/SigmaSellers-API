import { Request, Response } from "express";
import { SessionRequest } from "../auth-service/auth.interface";
import * as productService from "./product.service";

export const createProduct = async (req: SessionRequest, res: Response) => {
  try {
    const userId = req.session?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }

    const result = await productService.createProduct(
      userId.toString(),
      req.body,
    );

    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const query = {
      category: req.query.category as string,
      minPrice:
        req.query.minPrice !== undefined
          ? Number(req.query.minPrice)
          : undefined,
      maxPrice:
        req.query.maxPrice !== undefined
          ? Number(req.query.maxPrice)
          : undefined,
      sort: req.query.sort as string,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 12,
    };

    const result = await productService.getAllProducts(query);
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const getOwnerProducts = async (req: SessionRequest, res: Response) => {
  try {
    const userId = req.session?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized", success: false });
      return;
    }
    const result = await productService.getOwnerProducts(userId.toString());
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const findProductById = async (req: SessionRequest, res: Response) => {
  try {
    const { productId } = req.params;
    if (!productId) {
      res
        .status(401)
        .json({ message: "Enter a valid Product ID", success: false });
      return;
    }

    const result = await productService.findProductById(productId.toString());
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const searchProductByKeyword = async (
  req: SessionRequest,
  res: Response,
) => {
  try {
    const keyword = req.query.keyword;
    const result = await productService.searchProductByKeyword(
      keyword as string,
    );
    res.status(200).json({ ...result, success: true });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message, success: false });
    }
  }
};

export const productHealth = (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Product service is running successfully",
    service: "Product",
    timestamp: new Date().toISOString(),
  });
};
