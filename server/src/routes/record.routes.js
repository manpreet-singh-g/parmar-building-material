import express from "express";
import BusinessRecord from "../models/BusinessRecord.js";
const router = express.Router();
const allowed = new Set(["customers", "orders", "dispatch", "payments", "ledger", "enquiries"]);
function validResource(req, res, next) {
  if (!allowed.has(req.params.resource)) return res.status(404).json({ success: false, message: "Unknown module" });
  next();
}
router.use("/:resource", validResource);
router.get("/:resource", async (req, res) => {
  try { const records = await BusinessRecord.find({ resource: req.params.resource }).sort({ createdAt: -1 }); res.json({ success: true, records }); }
  catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
router.post("/:resource", async (req, res) => {
  try { const record = await BusinessRecord.create({ resource: req.params.resource, data: req.body }); res.status(201).json({ success: true, record }); }
  catch (e) { res.status(400).json({ success: false, message: e.message }); }
});
router.put("/:resource/:id", async (req, res) => {
  try { const record = await BusinessRecord.findOneAndUpdate({ _id: req.params.id, resource: req.params.resource }, { data: req.body }, { new: true, runValidators: true }); if (!record) return res.status(404).json({ success: false, message: "Record not found" }); res.json({ success: true, record }); }
  catch (e) { res.status(400).json({ success: false, message: e.message }); }
});
router.delete("/:resource/:id", async (req, res) => {
  try { const record = await BusinessRecord.findOneAndDelete({ _id: req.params.id, resource: req.params.resource }); if (!record) return res.status(404).json({ success: false, message: "Record not found" }); res.json({ success: true }); }
  catch (e) { res.status(400).json({ success: false, message: e.message }); }
});
export default router;
