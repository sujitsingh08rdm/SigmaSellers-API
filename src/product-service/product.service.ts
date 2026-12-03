import { ProductDto } from "./product.dto";
import { ProductQueryInterface } from "./product.interface";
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

export const getAllProducts = async (query: ProductQueryInterface) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      sort = "newest",
      limit,
      page,
    } = query;

    // filter logic
    const filter: Record<string, any> = {};

    if (category) {
      filter.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) {
        filter.price.$gte = minPrice;
      }
      if (maxPrice !== undefined) {
        filter.price.$lte = maxPrice;
      }
    }

    // Sorting
    const sortOptions: Record<string, any> = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_dsc: { price: -1 },
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;

    // pagination
    const skip = (page - 1) * limit;

    const products = await Product.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(limit);

    const totalProducts = await Product.countDocuments(filter);

    return {
      products,
      totalProducts,
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      message: "all products fetched Successfully",
    };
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
