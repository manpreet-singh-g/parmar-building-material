import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Truck,
  Receipt,
  CreditCard,
  BookOpen,
  MessageSquare,
  BarChart3,
  Settings,
  Globe,
  LogOut,
  ContactRound,
} from "lucide-react";

function AdminLayout() {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Products & Inventory", path: "/admin/products", icon: Package },
    { name: "Customers", path: "/admin/customers", icon: Users },
    { name: "Suppliers", path: "/admin/suppliers", icon: ContactRound },
    { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
    { name: "External Purchases", path: "/admin/purchases", icon: Receipt },
    { name: "Dispatch", path: "/admin/dispatch", icon: Truck },
    { name: "Payments", path: "/admin/payments", icon: CreditCard },
    { name: "Customer Khata", path: "/admin/ledger", icon: BookOpen },
    { name: "Enquiries", path: "/admin/enquiries", icon: MessageSquare },
    { name: "Reports", path: "/admin/reports", icon: BarChart3 },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-logo">P</div>
          <div>
            <strong>PARMAR</strong>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <p className="admin-menu-title">MAIN MENU</p>

        <nav className="admin-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin"}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <button onClick={() => navigate("/")}>
            <Globe size={18} /> View Website
          </button>

          <button onClick={() => navigate("/admin/login")}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <strong>Parmar Building Material</strong>
            <span>Management Dashboard</span>
          </div>
          <div className="admin-user">
            <div className="admin-avatar">P</div>
            <span>Administrator</span>
          </div>
        </header>

        <section className="admin-page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default AdminLayout;