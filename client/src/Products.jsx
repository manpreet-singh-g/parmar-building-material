
import { useEffect, useState } from "react";
import "./Products.css";

const API_URL = "http://localhost:5000/api/products";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    category: "Cement",
    unit: "Bag",
    salePrice: "",
    purchasePrice: "",
    stockQuantity: "",
    lowStockThreshold: "10",
    description: "",
  };

  const [form, setForm] = useState(emptyForm);

  async function loadProducts() {
    try {
      setError("");
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load products");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  }

  
  function openEditForm(product) {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      category: product.category || "Cement",
      unit: product.unit || "Bag",
      salePrice: String(product.salePrice ?? ""),
      purchasePrice: String(product.purchasePrice ?? 0),
      stockQuantity: String(product.stockQuantity ?? 0),
      lowStockThreshold: String(product.lowStockThreshold ?? 10),
      description: product.description || "",
    });

    setShowForm(true);
    setError("");
  }

  async function handleDeactivate(product) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${product.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/${product._id}/deactivate`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not deactivate product");
      }

      alert("Product deactivated successfully!");
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to deactivate product");
    }
  }


  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const productData = {
        ...form,
        salePrice: Number(form.salePrice),
        purchasePrice: Number(form.purchasePrice || 0),
        stockQuantity: Number(form.stockQuantity || 0),
        lowStockThreshold: Number(form.lowStockThreshold || 10),
      };

      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not save product"
        );
      }

      closeForm();
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to save product");
    }
  }

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="products-page">
      <div className="products-heading">
        <div>
          <span className="products-breadcrumb">
            Inventory / Products
          </span>
          <h1>Products & Inventory</h1>
          <p>Manage your building materials, prices and stock.</p>
        </div>

        <button className="add-product-btn" onClick={openAddForm}>
          + Add Product
        </button>
      </div>

      {error && <div className="products-error">{error}</div>}

      {showForm && (
        <section className="product-form-card">
          <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="product-form-grid">
              <label>
                Product Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Ambuja Cement"
                  required
                />
              </label>

              <label>
                Category *
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Cement</option>
                  <option>Sand</option>
                  <option>Bricks</option>
                  <option>Gravel</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Unit *
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                >
                  <option>Bag</option>
                  <option>CFT</option>
                  <option>Piece</option>
                  <option>Ton</option>
                  <option>Kg</option>
                  <option>Unit</option>
                </select>
              </label>

              <label>
                Selling Price (₹) *
                <input
                  type="number"
                  name="salePrice"
                  value={form.salePrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label>
                Purchase Price (₹)
                <input
                  type="number"
                  name="purchasePrice"
                  value={form.purchasePrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </label>

              <label>
                Available Stock
                <input
                  type="number"
                  name="stockQuantity"
                  value={form.stockQuantity}
                  onChange={handleChange}
                  min="0"
                />
              </label>

              <label>
                Low Stock Alert Level
                <input
                  type="number"
                  name="lowStockThreshold"
                  value={form.lowStockThreshold}
                  onChange={handleChange}
                  min="0"
                />
              </label>

              <label className="product-description">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Additional product details..."
                />
              </label>
            </div>

            <div className="product-form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button type="submit" className="save-product-btn">
                {editingId ? "Update Product" : "Save Product"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="product-summary">
        <div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div>
          <span>Active Products</span>
          <strong>
            {products.filter((product) => product.isActive).length}
          </strong>
        </div>

        <div>
          <span>Low Stock Items</span>
          <strong>
            {
              products.filter(
                (product) =>
                  product.stockQuantity <= product.lowStockThreshold
              ).length
            }
          </strong>
        </div>
      </section>

      <section className="products-table-card">
        <div className="products-table-heading">
          <div>
            <h2>All Products</h2>
            <p>Your building material inventory</p>
          </div>

          <input
            className="product-search"
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <p className="products-message">Loading products...</p>
        ) : (
          <div className="products-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>UNIT</th>
                  <th>SELLING PRICE</th>
                  <th>STOCK</th>
                  <th>STOCK STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const lowStock =
                    product.stockQuantity <= product.lowStockThreshold;

                  return (
                    <tr key={product._id}>
                      <td><strong>{product.name}</strong></td>
                      <td>{product.category}</td>
                      <td>{product.unit}</td>
                      <td>
                        ₹{Number(product.salePrice).toLocaleString("en-IN")}
                      </td>
                      <td>{product.stockQuantity}</td>
                      <td>
                        <span
                          className={`stock-status ${
                            lowStock ? "low" : "available"
                          }`}
                        >
                          {lowStock ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td>
                      <button
  type="button"
  className="edit-product-btn"
  onClick={() => openEditForm(product)}
>
  Edit
</button>

{product.isActive && (
<button
  type="button"
  className="deactivate-product-btn"
  onClick={() => handleDeactivate(product)}
>
  Deactivate
</button>
)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredProducts.length === 0 && (
              <p className="products-message">
                {search
                  ? "No matching products found."
                  : "No products added yet. Click Add Product to get started."}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Products;
