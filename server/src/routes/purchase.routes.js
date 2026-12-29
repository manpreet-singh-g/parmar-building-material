import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
import ExternalPurchase from "../models/ExternalPurchase.js";

const router = express.Router();

// Get all external purchases
router.get("/", async (req, res) => {
  try {
    const purchases = await ExternalPurchase.find()
      .populate("product", "name category unit")
      .populate("supplier", "name phone address")
      .sort({ purchaseDate: -1, createdAt: -1 });

    res.json({
      success: true,
      count: purchases.length,
      purchases,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Create external purchase and increase stock
router.post("/", async (req, res) => {
  let session;

  try {
    const {
      supplierId,
      productId,
      quantity,
      purchasePrice,
      purchaseDate,
      notes,
    } = req.body;

    // Validate supplier
    if (!mongoose.isValidObjectId(supplierId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid supplier",
      });
    }

    // Validate product
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product",
      });
    }

    const qty = Number(quantity);
    const price = Number(purchasePrice);

    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than zero",
      });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Purchase price cannot be negative",
      });
    }

    // Find active supplier
    const supplier = await Supplier.findOne({
      _id: supplierId,
      isActive: true,
    });

    if (!supplier) {
      return res.status(400).json({
        success: false,
        message: "Supplier not found or inactive",
      });
    }

    session = await mongoose.startSession();

    let createdPurchaseId;

    await session.withTransaction(async () => {
      const product = await Product.findById(productId).session(session);

      if (!product) {
        throw new Error("Product not found");
      }

      const totalAmount = qty * price;

      const [purchase] = await ExternalPurchase.create(
        [
          {
            supplier: supplier._id,
            supplierName: supplier.name,
            supplierPhone: supplier.phone || "",
            product: product._id,
            productName: product.name,
            quantity: qty,
            unit: product.unit,
            purchasePrice: price,
            totalAmount,
            purchaseDate: purchaseDate || new Date(),
            notes: notes || "",
          },
        ],
        { session }
      );

      // Increase product stock
      product.stockQuantity += qty;
      await product.save({ session });

      createdPurchaseId = purchase._id;
    });

    const purchase = await ExternalPurchase.findById(createdPurchaseId)
      .populate("product", "name category unit")
      .populate("supplier", "name phone address");

    res.status(201).json({
      success: true,
      message: "External purchase saved and stock updated successfully",
      purchase,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

export default router;