import { model, Schema } from "mongoose";
import { ProductCategory } from "./product.enum";
import { ProductModelInterface } from "./product.interface";

const productSchema = new Schema<ProductModelInterface>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "Auth", required: true },
    name: { type: String, required: [true, "Product Name is Required"] },
    description: {
      type: String,
      required: [true, "Product Description is required"],
    },
    images: { type: [String] },
    price: { type: Number, required: true },
    discount: { type: Number, required: true, default: 0 },
    category: {
      type: String,
      enum: Object.values(ProductCategory),
      default: ProductCategory.UNLISTED,
    },
    stocks: {
      type: Number,
      required: true,
      default: 0,
    },
    threshold: {
      type: Number,
      required: true,
      default: 3,
    },
  },
  { timestamps: true },
);

const Product = model<ProductModelInterface>("Product", productSchema);
export default Product;
