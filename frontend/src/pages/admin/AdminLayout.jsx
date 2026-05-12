import React, { useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext";
import { LayoutDashboard, Package, Receipt, LogOut } from "lucide-react";

const links = [
  { to: "/admin/products", label: "Produk", icon: Package },
  { to: "/admin/orders", label: "Pesanan", icon: Receipt },
];

export const AdminLayout = ({ children, title }) => {
  const { isAuthed, logout } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthed) navigate("/admin/login");
  }, [isAuthed, navigate]);

  if (!isAuthed) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
          <Link to="/admin/products" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#000080] flex items-center justify-center">
              <span className="font-display font-black text-white">S</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-black text-[#000080]">SATCI</span>
              <span className="text-[10px] uppercase tracking-widest text-[#475569]">Admin</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xs uppercase tracking-wider font-bold text-[#475569] hover:text-[#000080]">
              Lihat Toko
            </Link>
            <button
              data-testid="admin-logout-btn"
              onClick={() => {
                logout();
                navigate("/admin/login");
              }}
              className="text-xs uppercase tracking-wider font-bold text-[#475569] hover:text-red-600 flex items-center gap-2"
            >
              <LogOut className="w-3 h-3" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-[#E2E8F0] p-2">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={`admin-nav-${l.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#000080] text-white"
                      : "text-[#0A0F1A] hover:bg-[#F8FAFC]"
                  }`
                }
              >
                <l.icon className="w-4 h-4" /> {l.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="lg:col-span-9">
          {title && (
            <h1 className="font-display font-black text-3xl text-[#0A0F1A] tracking-tight mb-6">{title}</h1>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};
