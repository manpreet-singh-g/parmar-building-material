
import { useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";

const styles = {
  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dce1e8",
    borderRadius: "7px",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#fff",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "7px",
    color: "#344054",
  },
  button: {
    padding: "10px 17px",
    border: "none",
    borderRadius: "7px",
    background: "#17243a",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 600,
  },
  secondary: {
    padding: "10px 17px",
    border: "1px solid #dce1e8",
    borderRadius: "7px",
    background: "#fff",
    cursor: "pointer",
    fontWeight: 600,
  },
  card: {
    background: "#fff",
    border: "1px solid #e5e9ef",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "20px",
  },
};

export default function Orders() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
  });

  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [rows, setRows] = useState([]);

  const [loading, setLoading] = useState(true);
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [productChoice, setProductChoice] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [customerResult, productResult] = await Promise.all([
        api.get("/records/customers"),
        api.get("/products?public=true"),
      ]);

      setCustomers(customerResult.records || []);
      setProducts(productResult.products || []);
    } catch (err) {
      setError(err.message || "Unable to load data");
    } finally {
      setLoading(false);
    }
  }

  const filteredCustomers = useMemo(() => {
    const search = customerSearch.trim().toLowerCase();

    if (!search) return customers;

    return customers.filter((record) => {
      const customer = record.data || {};

      return (
        (customer.name || "").toLowerCase().includes(search) ||
        (customer.phone || "").toLowerCase().includes(search) ||
        (customer.address || "").toLowerCase().includes(search)
      );
    });
  }, [customers, customerSearch]);

  function updateCustomerForm(e) {
    setCustomerForm({
      ...customerForm,
      [e.target.name]: e.target.value,
    });
  }

  async function saveCustomer(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const phone = customerForm.phone.trim();

    const existing = customers.find(
      (record) =>
        (record.data?.phone || "").replace(/\D/g, "") ===
        phone.replace(/\D/g, "")
    );

    if (existing) {
      setSelectedCustomer(existing);
      setCustomerSearch("");
      setShowCustomerForm(false);
      setMessage("Existing customer selected.");
      return;
    }

    setSavingCustomer(true);

    try {
      const result = await api.post("/records/customers", customerForm);

      const newCustomer = result.record;

      setCustomers((previous) => [newCustomer, ...previous]);
      setSelectedCustomer(newCustomer);
      setCustomerSearch("");
      setShowCustomerForm(false);

      setCustomerForm({
        name: "",
        phone: "",
        address: "",
        notes: "",
      });

      setMessage("Customer saved successfully.");
    } catch (err) {
      setError(err.message || "Could not save customer");
    } finally {
      setSavingCustomer(false);
    }
  }

  function addProduct() {
    const product = products.find((p) => p._id === productChoice);

    if (!product) return;

    if (rows.some((row) => row.productId === product._id)) {
      setError("This product is already added.");
      return;
    }

    setRows((previous) => [
      ...previous,
      {
        productId: product._id,
        productName: product.name,
        category: product.category,
        unit: product.unit,
        quantity: 1,
        salePrice: product.salePrice,
        unitPrice: product.salePrice,
      },
    ]);

    setProductChoice("");
    setError("");
  }

  function updateRow(index, field, value) {
    setRows((previous) =>
      previous.map((row, i) =>
        i === index
          ? { ...row, [field]: value }
          : row
      )
    );
  }

  function removeRow(index) {
    setRows((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  const total = rows.reduce(
    (sum, row) =>
      sum +
      Math.max(0, Number(row.quantity) || 0) *
        Math.max(0, Number(row.unitPrice) || 0),
    0
  );

  async function saveOrder(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!selectedCustomer) {
      setError("Please save or select a customer first.");
      return;
    }

    if (rows.length === 0) {
      setError("Please add at least one product.");
      return;
    }

    if (
      rows.some(
        (row) =>
          Number(row.quantity) <= 0 ||
          Number(row.unitPrice) < 0
      )
    ) {
      setError("Please enter valid quantities and prices.");
      return;
    }

    setSavingOrder(true);

    const order = {
      orderNumber: `ORD-${Date.now()}`,
      customerId: selectedCustomer._id,
      customerName: selectedCustomer.data.name,
      phone: selectedCustomer.data.phone,
      address: selectedCustomer.data.address,
      items: rows.map((row) => ({
        productId: row.productId,
        productName: row.productName,
        category: row.category,
        unit: row.unit,
        quantity: Number(row.quantity),
        salePrice: Number(row.salePrice),
        unitPrice: Number(row.unitPrice),
        lineTotal:
          Number(row.quantity) * Number(row.unitPrice),
      })),
      amount: total,
      status: "Pending",
      orderDate: new Date().toISOString(),
    };

    try {
      await api.post("/records/orders", order);

      setMessage("Order saved successfully as Pending.");
      setRows([]);
      setSelectedCustomer(null);
      setCustomerSearch("");
    } catch (err) {
      setError(err.message || "Could not save order");
    } finally {
      setSavingOrder(false);
    }
  }

  if (loading) {
    return <div className="module-page">Loading order system...</div>;
  }

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <span className="products-breadcrumb">
            Management / Orders
          </span>
          <h1>Create New Order</h1>
          <p>Save customer details first, then add materials.</p>
        </div>
      </div>

      {error && (
        <div className="module-error">{error}</div>
      )}

      {message && (
        <div
          style={{
            padding: "12px",
            background: "#eaf8ef",
            color: "#176b36",
            borderRadius: "7px",
            marginBottom: "15px",
          }}
        >
          {message}
        </div>
      )}

      {/* CUSTOMER SECTION */}
      <section style={styles.card}>
        <h2>1. Customer Details</h2>

        {selectedCustomer ? (
          <div
            style={{
              background: "#f3f6fa",
              padding: "16px",
              borderRadius: "8px",
            }}
          >
            <strong>{selectedCustomer.data.name}</strong>
            <p>{selectedCustomer.data.phone}</p>
            <p>{selectedCustomer.data.address}</p>

            <button
              type="button"
              style={styles.secondary}
              onClick={() => {
                setSelectedCustomer(null);
                setRows([]);
                setMessage("");
              }}
            >
              Change Customer
            </button>
          </div>
        ) : (
          <>
            <label style={styles.label}>
              Search existing customer by name, phone or address
            </label>

            <input
              style={styles.input}
              placeholder="Enter customer name, phone number or address..."
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
            />

            {customerSearch.trim() && (
              <div
                style={{
                  border: "1px solid #e5e9ef",
                  borderRadius: "7px",
                  marginTop: "8px",
                  maxHeight: "220px",
                  overflowY: "auto",
                }}
              >
                {filteredCustomers.length === 0 ? (
                  <p style={{ padding: "12px" }}>
                    No matching customer found.
                  </p>
                ) : (
                  filteredCustomers.map((record) => (
                    <button
                      key={record._id}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(record);
                        setCustomerSearch("");
                        setMessage("Customer selected.");
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "12px",
                        border: "none",
                        borderBottom: "1px solid #eee",
                        background: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      <strong>{record.data.name}</strong>
                      <div>{record.data.phone}</div>
                      <small>{record.data.address}</small>
                    </button>
                  ))
                )}
              </div>
            )}

            <button
              type="button"
              style={{ ...styles.button, marginTop: "15px" }}
              onClick={() => setShowCustomerForm(!showCustomerForm)}
            >
              {showCustomerForm
                ? "Close Customer Form"
                : "Add New Customer"}
            </button>

            {showCustomerForm && (
              <form
                onSubmit={saveCustomer}
                style={{
                  marginTop: "20px",
                  padding: "18px",
                  background: "#f8fafc",
                  borderRadius: "8px",
                }}
              >
                <h3>Save New Customer</h3>

                {["name", "phone", "address"].map((field) => (
                  <div key={field} style={{ marginBottom: "14px" }}>
                    <label style={styles.label}>
                      {field === "name"
                        ? "Customer Name"
                        : field === "phone"
                        ? "Phone Number"
                        : "Delivery Address"}
                    </label>

                    <input
                      style={styles.input}
                      name={field}
                      value={customerForm[field]}
                      onChange={updateCustomerForm}
                      required
                    />
                  </div>
                ))}

                <label style={styles.label}>Notes (Optional)</label>
                <textarea
                  style={styles.input}
                  name="notes"
                  value={customerForm.notes}
                  onChange={updateCustomerForm}
                />

                <button
                  type="submit"
                  style={styles.button}
                  disabled={savingCustomer}
                >
                  {savingCustomer ? "Saving..." : "Save Customer"}
                </button>
              </form>
            )}
          </>
        )}
      </section>

      {/* PRODUCT SECTION */}
      <section style={styles.card}>
        <h2>2. Select Products</h2>

        <fieldset
          disabled={!selectedCustomer}
          style={{ border: "none", padding: 0, margin: 0 }}
        >
          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <select
              style={{ ...styles.input, flex: "1 1 220px" }}
              value={productChoice}
              onChange={(e) => setProductChoice(e.target.value)}
            >
              <option value="">Select a product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} - ₹{product.salePrice} / {product.unit}
                </option>
              ))}
            </select>

            <button
              type="button"
              style={styles.button}
              onClick={addProduct}
            >
              Add Product
            </button>
          </div>
        </fieldset>

        {!selectedCustomer && (
          <p style={{ color: "#777", marginTop: "12px" }}>
            Save or select a customer before adding products.
          </p>
        )}

        {rows.length > 0 && (
          <div style={{ overflowX: "auto", marginTop: "20px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f3f6fa", textAlign: "left" }}>
                  <th style={{ padding: "12px" }}>Product</th>
                  <th style={{ padding: "12px" }}>Quantity</th>
                  <th style={{ padding: "12px" }}>Default Price</th>
                  <th style={{ padding: "12px" }}>Order Price</th>
                  <th style={{ padding: "12px" }}>Total</th>
                  <th style={{ padding: "12px" }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.productId}>
                    <td style={{ padding: "12px" }}>
                      <strong>{row.productName}</strong>
                      <div>{row.unit}</div>
                    </td>

                    <td style={{ padding: "12px" }}>
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        style={{ ...styles.input, minWidth: "90px" }}
                        value={row.quantity}
                        onChange={(e) =>
                          updateRow(index, "quantity", e.target.value)
                        }
                      />
                    </td>

                    <td style={{ padding: "12px" }}>
                      ₹{row.salePrice}
                    </td>

                    <td style={{ padding: "12px" }}>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        style={{ ...styles.input, minWidth: "100px" }}
                        value={row.unitPrice}
                        onChange={(e) =>
                          updateRow(index, "unitPrice", e.target.value)
                        }
                      />
                    </td>

                    <td style={{ padding: "12px" }}>
                      ₹
                      {(
                        Number(row.quantity || 0) *
                        Number(row.unitPrice || 0)
                      ).toFixed(2)}
                    </td>

                    <td style={{ padding: "12px" }}>
                      <button
                        type="button"
                        style={styles.secondary}
                        onClick={() => removeRow(index)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ORDER SUMMARY */}
      <section style={styles.card}>
        <h2>3. Order Summary</h2>

        <h1 style={{ color: "#17243a" }}>
          ₹{total.toFixed(2)}
        </h1>

        <button
          type="button"
          style={styles.button}
          onClick={saveOrder}
          disabled={!selectedCustomer || rows.length === 0 || savingOrder}
        >
          {savingOrder ? "Saving Order..." : "Save Order"}
        </button>

        <p style={{ color: "#777", fontSize: "12px", marginTop: "12px" }}>
          Orders are currently saved with Pending status.
          Stock deduction will be connected in the next step.
        </p>
      </section>
    </div>
  );
}
