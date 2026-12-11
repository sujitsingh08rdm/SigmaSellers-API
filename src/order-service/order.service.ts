import Order from "./order.model";

export const createOrder = async (payload: any) => {
  try {
    const order = await Order.create(payload);
    console.log(order);

    return { order, message: "order added Successfully" };
  } catch (error) {
    throw error;
  }
};

export const updateOrder = async (orderId: any, status: any) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    { status: status },
    { new: true, runValidators: true },
  );
  return { order, message: "order status updated" };
};

export const getOrders = async (role: any, userId: any) => {
  let orders;

  if (role === "user") {
    orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate("products")
      .populate("user");
  }

  if (role === "admin") {
    orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "-password")
      .populate("products");
  }

  return { orders, message: "order" };
};
