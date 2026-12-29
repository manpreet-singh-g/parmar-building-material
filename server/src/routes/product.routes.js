import express from "express";
import Product from "../models/Product.js";
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = req.query.public === "true" ? { isActive: true } : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, products });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.post("/", async (req, res) => {
  try { const product = await Product.create(req.body); res.status(201).json({ success: true, product }); }
  catch (error) { res.status(400).json({ success: false, message: error.message }); }
});
router.put("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
});
router.patch("/:id/deactivate", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
});
router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, message: "Product deleted" });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
});
export default router;
