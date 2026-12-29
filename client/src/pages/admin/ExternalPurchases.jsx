
import { useEffect, useState } from "react";
import "./ExternalPurchases.css";

const API_URL = "http://localhost:5000/api";

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function ExternalPurchases() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const emptyForm = {
    supplierId: "",
    productId: "",
    quantity: "",
    purchasePrice: "",
    purchaseDate: getToday(),
    notes: "",
  };

  const [form, setForm] = useState(emptyForm);

  async function loadData() {
    try {
      setError("");

      const [productResponse, purchaseResponse, supplierResponse] =
        await Promise.all([
          fetch(`${API_URL}/products?public=true`),
          fetch(`${API_URL}/purchases`),
          fetch(`${API_URL}/suppliers?active=true`),
        ]);

      const productData = await productResponse.json();
      const purchaseData = await purchaseResponse.json();
      const supplierData = await supplierResponse.json();

      if (!productResponse.ok) {
        throw new Error(productData.message || "Could not load products");
      }

      if (!purchaseResponse.ok) {
        throw new Error(purchaseData.message || "Could not load purchases");
      }

      if (!supplierResponse.ok) {
        throw new Error(supplierData.message || "Could not load suppliers");
      }

      setProducts(productData.products || []);
      setPurchases(purchaseData.purchases || []);
      setSuppliers(supplierData.suppliers || []);
    } catch (err) {
      setError(err.message || "Unable to load purchase data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => {
      const updated = { ...previous, [name]: value };

      if (name === "productId") {
        const selectedProduct = products.find(
          (product) => product._id === value
        );

        updated.purchasePrice = selectedProduct
          ? String(selectedProduct.purchasePrice ?? 0)
          : "";
      }

      return updated;
    });
  }

  const selectedSupplier = suppliers.find(
    (supplier) => supplier._id === form.supplierId
  );

  function openForm() {
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setForm(emptyForm);
  }

  const totalAmount =
    Number(form.quantity || 0) * Number(form.purchasePrice || 0);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.supplierId) {
      setError("Please select a supplier.");
      return;
    }

    if (!form.productId) {
      setError("Please select a product.");
      return;
    }

    if (Number(form.quantity) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    if (Number(form.purchasePrice) < 0) {
      setError("Purchase price cannot be negative.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/purchases`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save purchase");
      }

      closeForm();
      setSuccess(
        "Purchase saved successfully. Product stock has been updated."
      );

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save purchase");
    } finally {
      setSaving(false);
    }
  }

  const filteredPurchases = purchases.filter((purchase) =>
    `${purchase.supplierName} ${purchase.productName} ${purchase.supplierPhone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPurchases = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.totalAmount || 0),
    0
  );

  return (
    <div className="purchase-page">
      <div className="purchase-heading">
        <div>
          <span className="purchase-breadcrumb">
            Inventory / External Purchases
          </span>
          <h1>External Purchases</h1>
          <p>Record materials purchased from other shopkeepers.</p>
        </div>

        <button className="purchase-add-btn" onClick={openForm}>
          + Add Purchase
        </button>
      </div>

      {error && <div className="purchase-error">{error}</div>}
      {success && <div className="purchase-success">{success}</div>}

      {showForm && (
        <section className="purchase-form-card">
          <h2>Record External Purchase</h2>

          <form onSubmit={handleSubmit}>
            <div className="purchase-form-grid">
              <label>
                Select Supplier *
                <select
                  name="supplierId"
                  value={form.supplierId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a supplier</option>

                  {suppliers.map((supplier) => (
                    <option key={supplier._id} value={supplier._id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>

                {suppliers.length === 0 && (
                  <small>
                    No active suppliers found. Add a supplier in Supplier
                    Management first.
                  </small>
                )}
              </label>

              <label>
                Supplier Phone
                <input
                  value={selectedSupplier?.phone || ""}
                  readOnly
                  placeholder="Supplier phone number"
                />
              </label>

              <label>
                Select Product *
                <select
                  name="productId"
                  value={form.productId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a product</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name} ({product.unit})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Purchase Date *
                <input
                  type="date"
                  name="purchaseDate"
                  value={form.purchaseDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Quantity *
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  placeholder="Enter quantity"
                  required
                />
              </label>

              <label>
                Purchase Price Per Unit (₹) *
                <input
                  type="number"
                  name="purchasePrice"
                  value={form.purchasePrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="Enter purchase price"
                  required
                />
              </label>

              <label className="purchase-notes">
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional details..."
                />
              </label>
            </div>

            <div className="purchase-total">
              <span>Total Purchase Amount</span>
              <strong>
                ₹{totalAmount.toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}
              </strong>
            </div>

            <div className="purchase-form-actions">
              <button
                type="button"
                className="purchase-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="purchase-save-btn"
                disabled={saving || suppliers.length === 0}
              >
                {saving ? "Saving..." : "Save Purchase"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="purchase-summary">
        <div>
          <span>Total Purchase Records</span>
          <strong>{purchases.length}</strong>
        </div>

        <div>
          <span>Total Purchase Amount</span>
          <strong>
            ₹{totalPurchases.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
          </strong>
        </div>
      </section>

      <section className="purchase-table-card">
        <div className="purchase-table-heading">
          <div>
            <h2>Purchase History</h2>
            <p>All materials purchased from external suppliers.</p>
          </div>

          <input
            type="search"
            className="purchase-search"
            placeholder="Search supplier or product..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <p className="purchase-message">Loading purchases...</p>
        ) : (
          <div className="purchase-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>SUPPLIER</th>
                  <th>PRODUCT</th>
                  <th>QUANTITY</th>
                  <th>PRICE / UNIT</th>
                  <th>TOTAL</th>
                </tr>
              </thead>

              <tbody>
                {filteredPurchases.map((purchase) => (
                  <tr key={purchase._id}>
                    <td>
                      {new Date(purchase.purchaseDate).toLocaleDateString(
                        "en-IN"
                      )}
                    </td>
                    <td>
                      <strong>{purchase.supplierName}</strong>
                      <small>{purchase.supplierPhone}</small>
                    </td>
                    <td>{purchase.productName}</td>
                    <td>
                      {purchase.quantity} {purchase.unit}
                    </td>
                    <td>
                      ₹{Number(purchase.purchasePrice).toLocaleString("en-IN")}
                    </td>
                    <td>
                      <strong>
                        ₹{Number(purchase.totalAmount).toLocaleString("en-IN")}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPurchases.length === 0 && (
              <p className="purchase-message">
                {search
                  ? "No matching purchases found."
                  : "No external purchases recorded yet."}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default ExternalPurchases;
