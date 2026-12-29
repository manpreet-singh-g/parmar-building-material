
import { useEffect, useState } from "react";
import "./Suppliers.css";

const API_URL = "http://localhost:5000/api/suppliers";

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  notes: "",
};

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadSuppliers() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}?active=${showInactive ? "false" : "true"}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load suppliers");
      }

      setSuppliers(data.suppliers || []);
    } catch (err) {
      setError(err.message || "Unable to load suppliers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, [showInactive]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEditForm(supplier) {
    setForm({
      name: supplier.name || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      notes: supplier.notes || "",
    });
    setEditingId(supplier._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Supplier name is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save supplier");
      }

      closeForm();
      setSuccess(
        editingId
          ? "Supplier updated successfully."
          : "Supplier added successfully."
      );

      await loadSuppliers();
    } catch (err) {
      setError(err.message || "Unable to save supplier");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(supplier) {
    const newStatus = !supplier.isActive;

    const confirmed = window.confirm(
      `${newStatus ? "Activate" : "Deactivate"} ${supplier.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${supplier._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isActive: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update supplier");
      }

      setSuccess(data.message);
      await loadSuppliers();
    } catch (err) {
      setError(err.message || "Unable to update supplier");
    }
  }

  const filteredSuppliers = suppliers.filter((supplier) =>
    `${supplier.name} ${supplier.phone} ${supplier.address}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="suppliers-page">
      <div className="suppliers-heading">
        <div>
          <span className="suppliers-breadcrumb">
            Inventory / Supplier Management
          </span>
          <h1>Supplier Management</h1>
          <p>Manage your material suppliers and shopkeepers.</p>
        </div>

        {!showInactive && (
          <button className="supplier-add-btn" onClick={openAddForm}>
            + Add Supplier
          </button>
        )}
      </div>

      {error && <div className="supplier-error">{error}</div>}
      {success && <div className="supplier-success">{success}</div>}

      {showForm && (
        <section className="supplier-form-card">
          <h2>{editingId ? "Edit Supplier" : "Add New Supplier"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="supplier-form-grid">
              <label>
                Supplier / Shop Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </label>

              <label>
                Address
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter supplier address"
                />
              </label>

              <label>
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional details..."
                />
              </label>
            </div>

            <div className="supplier-form-actions">
              <button
                type="button"
                className="supplier-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="supplier-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update Supplier" : "Save Supplier"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="supplier-toolbar">
        <input
          type="search"
          placeholder="Search by name, phone or address..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <label className="supplier-inactive-toggle">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(event) => setShowInactive(event.target.checked)}
          />
          Show inactive suppliers
        </label>
      </section>

      <section className="supplier-table-card">
        <div className="supplier-table-heading">
          <h2>{showInactive ? "Inactive Suppliers" : "Active Suppliers"}</h2>
          <span>{filteredSuppliers.length} suppliers</span>
        </div>

        {loading ? (
          <p className="supplier-message">Loading suppliers...</p>
        ) : (
          <div className="supplier-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SUPPLIER NAME</th>
                  <th>PHONE</th>
                  <th>ADDRESS</th>
                  <th>NOTES</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier._id}>
                    <td><strong>{supplier.name}</strong></td>
                    <td>{supplier.phone || "—"}</td>
                    <td>{supplier.address || "—"}</td>
                    <td>{supplier.notes || "—"}</td>
                    <td>
                      <div className="supplier-actions">
                        {!showInactive && (
                          <button
                            className="supplier-edit-btn"
                            onClick={() => openEditForm(supplier)}
                          >
                            Edit
                          </button>
                        )}

                        <button
                          className="supplier-status-btn"
                          onClick={() => changeStatus(supplier)}
                        >
                          {showInactive ? "Activate" : "Deactivate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredSuppliers.length === 0 && (
              <p className="supplier-message">
                No suppliers found.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Suppliers;
