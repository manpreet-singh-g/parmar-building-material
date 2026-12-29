import express from "express";
import Product from "../models/Product.js";
import BusinessRecord from "../models/BusinessRecord.js";
const router = express.Router();
router.get("/", async (_req, res) => {
  try {
    const [products, customers, orders, payments, enquiries, lowStock] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      BusinessRecord.countDocuments({ resource: "customers" }),
      BusinessRecord.countDocuments({ resource: "orders" }),
      BusinessRecord.find({ resource: "payments" }).lean(),
      BusinessRecord.countDocuments({ resource: "enquiries" }),
      Product.countDocuments({ isActive: true, $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] } }),
    ]);
    const totalPayments = payments.reduce((sum, item) => sum + Number(item.data?.amount || 0), 0);
    res.json({ success: true, stats: { products, customers, orders, payments: totalPayments, enquiries, lowStock } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
export default router;
