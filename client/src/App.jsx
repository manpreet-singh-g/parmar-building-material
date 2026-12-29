
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import Products from "./Products";

import Home from "./pages/public/Home";
import About from "./pages/public/About";
import PublicProducts from "./pages/public/Products";
import ProductDetails from "./pages/public/ProductDetails";
import Gallery from "./pages/public/Gallery";
import Contact from "./pages/public/Contact";

import Dashboard from "./pages/admin/Dashboard";
import Customers from "./pages/admin/Customers";
import Orders from "./pages/admin/Orders";
import Dispatch from "./pages/admin/Dispatch";
import Payments from "./pages/admin/Payments";
import Ledger from "./pages/admin/Ledger";
import Enquiries from "./pages/admin/Enquiries";
import Reports from "./pages/admin/Reports";
import Settings from "./pages/admin/Settings";
import ExternalPurchases from "./pages/admin/ExternalPurchases";
import Suppliers from "./pages/admin/Suppliers";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<PublicProducts />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* Admin Management Software */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="customers" element={<Customers />} />
          <Route path="orders" element={<Orders />} />
          <Route path="purchases" element={<ExternalPurchases />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="dispatch" element={<Dispatch />} />
          <Route path="payments" element={<Payments />} />
          <Route path="ledger" element={<Ledger />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route
          path="*"
          element={<h1 style={{ padding: 40 }}>Page Not Found</h1>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
