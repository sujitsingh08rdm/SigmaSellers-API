import { Document, Schema } from "mongoose";
import { ProductCategory } from "./product.enum";

export interface ProductModelInterface extends Document {
  owner: Schema.Types.ObjectId | string;
  name: string;
  description: string;
  images: string[];
  price: number;
  discount?: number;
  category: ProductCategory;
  stocks?: number;
  threshold?: number;
  vector: number[];
}

export interface ProductQueryInterface {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page: number;
  limit: number;
}
