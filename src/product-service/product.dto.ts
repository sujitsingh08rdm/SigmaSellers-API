import z from "zod";
import { ProductCategory } from "./product.enum";

export const createProductDtoSchema = z
  .object({
    owner: z.string().optional(),
    name: z.string().trim().min(1, "Name is required"),
    description: z.string().trim().min(1, "Description is required"),
    images: z.array(z.string()).optional(),
    price: z.coerce.number().positive("Price Must be greater then Zero"),
    discount: z.coerce.number().gte(0).optional(),
    category: z.enum(ProductCategory).optional(),
    stocks: z.coerce.number().gte(0),
    threshold: z.coerce.number().gte(0).optional(),
  })
  .strict();

export const updateProductDtoSchema = createProductDtoSchema.partial().extend({
  existingImages: z.string().optional(), // JSON: (string | null)[] , kept images by slot
  newImageSlots: z.string().optional(), // JSON: number[] , slot index for each uploaded file
});

export const updateProductStockDtoSchema = z
  .object({
    stocks: z.coerce.number().gte(0).optional(),
    threshold: z.coerce.number().gte(0).optional(),
  })
  .strict();

export type UpdateProductDto = z.infer<typeof updateProductDtoSchema>;
export type ProductDto = z.infer<typeof createProductDtoSchema>;
export type StockDto = z.infer<typeof updateProductStockDtoSchema>;
