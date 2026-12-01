import z from "zod";
import { ProductCategory } from "./product.enum";

export const createProductDtoSchema = z
  .object({
    owner: z.string().optional(),
    name: z.string().trim().min(1, "Name is required"),
    description: z.string().trim().min(1, "Description is required"),
    images: z.array(z.string()).optional(),
    price: z.number().positive("Price Must be greater then Zero"),
    discount: z.number().gte(0).optional(),
    category: z.enum(ProductCategory).optional(),
    stock: z.number().gte(0),
  })
  .strict();

export type ProductDto = z.infer<typeof createProductDtoSchema>;
