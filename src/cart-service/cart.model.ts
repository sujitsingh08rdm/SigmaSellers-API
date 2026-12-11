import { model, Schema } from "mongoose";
import { CartInterface } from "./cart.interface";

const cartSchema = new Schema<CartInterface>(
  {
    user: { type: Schema.ObjectId, ref: "Auth", required: true },
    product: { type: Schema.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, default: 1, required: true },
  },
  { timestamps: true },
);

const Cart = model<CartInterface>("Cart", cartSchema);

export default Cart;
