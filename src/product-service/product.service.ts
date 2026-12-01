import { ProductDto } from "./product.dto";
import Product from "./product.model";

export const createProduct = async (userId: string, body: ProductDto) => {
  try {
    body.owner = userId;
    const product = await Product.create(body);
    return { product, message: "product created Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const getAllProducts = async () => {
  try {
    const products = await Product.find();
    return { products, message: "all products fetched Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const getOwnerProducts = async (userId: string) => {
  try {
    const products = await Product.find({ owner: userId });
    return { products, message: "owner products fetched Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const findProductById = async (productId: string) => {
  try {
    const product = await Product.findById({ _id: productId });
    if (!product) {
      throw new Error("No product found");
    }
    return { product, message: "product fetched Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const searchProductByKeyword = async (keyword: string) => {
  try {
    const products = await Product.find({
      $or: [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
      ],
    });

    return { products, message: "Searched products Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};
