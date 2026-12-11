import Cart from "./cart.model";

export const addToCart = async (userId: string, productId: string) => {
  const payload = {
    user: userId,
    product: productId,
  };

  const cart = await Cart.create(payload);
  return { message: "Product added to Cart", cart };
};

export const updateCartQuantity = async (cartId: string, quantity: number) => {
  const cart = await Cart.findByIdAndUpdate(
    cartId,
    { quantity },
    { new: true },
  );
  return { message: "Cart Quantity updated", cart };
};

export const getUserCarts = async (userId: string) => {
  const cartQuantity = await Cart.find({ user: userId }).populate("product");
  return { message: "Cart Items Fetched", cartQuantity };
};

export const getUserCartsQuantity = async (userId: string) => {
  const cartQuantity = await Cart.countDocuments({ user: userId });
  return { message: "Cart Quantity Fetched", cartQuantity };
};

export const deleteCart = async (cartId: string) => {
  try {
    await Cart.findByIdAndDelete(cartId);
    return { message: "Cart Deleted" };
  } catch (error) {
    throw error;
  }
};

export const clearUserCart = async (userId: string) => {
  try {
    console.log(userId, "user");
    const data = await Cart.deleteMany({ user: userId });
    console.log(data);

    console.log("cart deltet");
    return { message: "User cart cleared" };
  } catch (error) {}
};
