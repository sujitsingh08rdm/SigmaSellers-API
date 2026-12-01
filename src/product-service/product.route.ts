import { Router } from "express";
import {
  createProduct,
  findProductById,
  getAllProducts,
  getOwnerProducts,
  productHealth,
  searchProductByKeyword,
} from "./product.controller";
import { authMiddleware, DtoMiddleware } from "../middleware/global.middleware";
import { createProductDtoSchema } from "./product.dto";

const ProductRouter = Router();

ProductRouter.get("/health", productHealth);
ProductRouter.get("/all", getAllProducts);
ProductRouter.get("/owner", authMiddleware, getOwnerProducts);
ProductRouter.get("/search", searchProductByKeyword);
ProductRouter.post(
  "/create",
  authMiddleware,
  DtoMiddleware(createProductDtoSchema),
  createProduct,
);
ProductRouter.get("/:productId", findProductById);

export default ProductRouter;
