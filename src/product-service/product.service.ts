import { ProductDto, UpdateProductDto } from "./product.dto";
import { ProductQueryInterface } from "./product.interface";
import fs from "fs/promises";
import path from "path";
import Product from "./product.model";
import { generateText, generateVector } from "../ai-service/ai.service";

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
      .limit(limit)
      .select("-vector");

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
    const products = await Product.find({ owner: userId }).select("-vector");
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
    const product = await Product.findById({ _id: productId }).select(
      "-vector",
    );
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
    }).select("-vector");

    return { products, message: "Searched products Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const searchProducts = async (keyword: string) => {
  try {
    const vector = await generateVector(keyword);
    const products = await Product.aggregate([
      {
        $vectorSearch: {
          index: "product_vector_index",
          path: "vector",
          queryVector: vector,
          numCandidates: 100,
          limit: 10,
        },
      },
      {
        $addFields: {
          score: { $meta: "vectorSearchScore" },
        },
      },
      {
        $project: {
          vector: 0,
          createdAt: 0,
          updatedAt: 0,
          __v: 0,
        },
      },
    ]);
    const context = products.map(
      (item, index) => `
      Product ${index + 1}
        Name : ${item.name}
        Category : ${item.category}
        description : ${item.description}
        price : ${item.price}
        discount : ${item.discount}
    `,
    );

    const prompt = `
      Role: 
        AI Product Assistant
      Context: 
        ${context}
      UserQuestion:
        ${keyword} 
      Rule: 
        - Answer the User Question, based on information provided in Context.
        - If the context dont have an information about the user question. Clear state no information available.
        - Dont invent anything related to product on your own.     
    `;
    const result = await generateText(prompt);
    return {
      products,
      result,
      keyword,
      message: "Searched products Successfully",
    };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

const MAX_IMAGES = 4;
const UPLOAD_DIR = path.join(process.cwd(), "uploads"); // adjust to your multer destination

export const updateProduct = async (
  userId: string,
  productId: string,
  body: UpdateProductDto,
  uploadedFiles: string[],
) => {
  try {
    const { existingImages, newImageSlots, ...fields } = body;

    // only the owner can edit
    const product = await Product.findOne({ _id: productId, owner: userId });
    if (!product) throw new Error("Product not found or access denied");

    const kept: (string | null)[] = existingImages
      ? JSON.parse(existingImages)
      : [];
    const slotsForNew: number[] = newImageSlots
      ? JSON.parse(newImageSlots)
      : [];

    // 1. start with kept images (only trust names that really belong to this product)
    const slots: (string | null)[] = Array(MAX_IMAGES).fill(null);
    kept.slice(0, MAX_IMAGES).forEach((img, i) => {
      if (img && product.images.includes(img)) slots[i] = img;
    });

    // 2. place new uploads into their slots
    uploadedFiles.forEach((filename, i) => {
      const slot = slotsForNew[i];
      if (Number.isInteger(slot) && slot >= 0 && slot < MAX_IMAGES) {
        slots[slot] = filename;
      }
    });

    const finalImages = slots.filter((s): s is string => !!s);
    if (finalImages.length === 0) {
      throw new Error("Product must have at least one image");
    }

    // 3. images that were replaced/removed
    const removed = product.images.filter((img) => !finalImages.includes(img));

    product.set({ ...fields, images: finalImages });
    await product.save();

    // 4. delete old files from disk only after DB save succeeded
    await Promise.all(
      removed.map((img) =>
        fs.unlink(path.join(UPLOAD_DIR, img)).catch(() => {}),
      ),
    );

    return { product, message: "product updated Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const updateProductStock = async (productId: string, body: any) => {
  try {
    await Product.findByIdAndUpdate({ _id: productId }, body);

    return { message: "product updated successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};

export const deleteProduct = async (productId: string) => {
  try {
    await Product.findByIdAndDelete({ _id: productId });
    return { message: "Product Delete Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
      throw error;
    }
  }
};
