import { model, Schema } from "mongoose";
import shortid from "shortid";

const orderSchema = new Schema(
  {
    user: { type: Schema.ObjectId, ref: "Auth", required: true },
    products: [{ type: Schema.ObjectId, ref: "Product", required: true }],
    prices: [{ type: Number, required: true }],
    discounts: [{ type: Number, required: true }],
    quantities: [{ type: Number, required: true }],
    grossTotal: { type: Number, required: true },
    paymentId: { type: String, unique: true, sparse: true },
    status: {
      type: String,
      enum: ["processing", "dispatched", "returned"],
      default: "processing",
    },
    orderId: { type: String },
  },
  { timestamps: true },
);

orderSchema.pre("save", function () {
  this.orderId = shortid.generate().toUpperCase();
});

const Order = model("Order", orderSchema);
export default Order;
