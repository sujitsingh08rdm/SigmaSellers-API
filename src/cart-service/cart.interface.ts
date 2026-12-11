import { ObjectId } from "mongoose";

export interface CartInterface {
  user: ObjectId | string;
  product: ObjectId | string;
  quantity: number;
}
