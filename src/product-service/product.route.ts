import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  findProductById,
  getAllProducts,
  getOwnerProducts,
  productHealth,
  searchProductByKeyword,
  updateProduct,
  updateProductStock,
} from "./product.controller";
import {
  authMiddleware,
  DtoMiddleware,
  upload,
} from "../middleware/global.middleware";
import {
  createProductDtoSchema,
  updateProductDtoSchema,
  updateProductStockDtoSchema,
} from "./product.dto";

const ProductRouter = Router();

ProductRouter.get("/health", productHealth);
ProductRouter.get("/all", getAllProducts);
ProductRouter.get("/owner", authMiddleware, getOwnerProducts);
ProductRouter.get("/search", searchProductByKeyword);
ProductRouter.post(
  "/create",
  authMiddleware,
  upload.array("images"),
  DtoMiddleware(createProductDtoSchema),
  createProduct,
);
ProductRouter.get("/:productId", findProductById);
ProductRouter.put(
  "/:productId",
  authMiddleware,
  upload.array("images"),
  DtoMiddleware(updateProductDtoSchema),
  updateProduct,
);
ProductRouter.put(
  "/:productId/stock",
  authMiddleware,
  DtoMiddleware(updateProductStockDtoSchema),
  updateProductStock,
);
ProductRouter.delete("/:productId/delete", authMiddleware, deleteProduct);

export default ProductRouter;
