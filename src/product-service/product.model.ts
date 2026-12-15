import { model, Schema } from "mongoose";
import { ProductCategory } from "./product.enum";
import { ProductModelInterface } from "./product.interface";
import { generateVector } from "../ai-service/ai.service";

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
    vector: {
      type: [Number],
    },
  },
  { timestamps: true },
);

productSchema.pre("save", async function () {
  const data = `
    Product: ${this.name}
    Description : ${this.description}
    Category : ${this.category}
    `;
  this.vector = await generateVector(data);
});

const Product = model<ProductModelInterface>("Product", productSchema);
export default Product;
