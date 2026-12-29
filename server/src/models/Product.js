
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["Cement", "Sand", "Bricks", "Gravel", "Other"],
    },

    unit: {
      type: String,
      required: true,
      enum: ["Bag", "CFT", "Piece", "Ton", "Kg", "Unit"],
    },

    salePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    purchasePrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    stockQuantity: {
  type: Number,
  default: 0,
},

    lowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
