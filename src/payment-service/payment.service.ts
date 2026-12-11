import Payment from "./payment.model";
import Razorpay from "razorpay";

const rzp = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const createPayment = async (payload: any) => {
  const payment = await Payment.create(payload);
  return { payment, message: "payment added Successfully" };
};

export const getPayments = async () => {
  const payments = await Payment.find()
    .sort({ createdAt: -1 })
    .populate("user")
    .populate({
      path: "order",
      populate: { path: "products", model: "Product" },
    });
  return { payments, message: "payments fetched" };
};

export const createRazorpayOrder = async (amount: any) => {
  const payload = {
    amount: Math.round(Number(amount) * 100),
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
  };
  const order = await rzp.orders.create(payload);
  return { order, message: "RZP Order Successfull" };
};
