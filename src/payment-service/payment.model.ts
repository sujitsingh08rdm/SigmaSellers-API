import { model, Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    user: { type: Schema.ObjectId, ref: "Auth", required: true },
    order: { type: Schema.ObjectId, ref: "Order", required: true },
    paymentId: { type: String, required: true, unique: true, sparse: true },
    vendor: {
      type: String,
      enum: ["razorpay", "stripe"],
      default: "razorpay",
    },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    status: { type: String, required: true },
    method: { type: String, required: true },
    tax: { type: Number, default: 0 },
    fee: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const Payment = model("Payment", paymentSchema);
export default Payment;
