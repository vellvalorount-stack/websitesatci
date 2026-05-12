import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Menu } from "lucide-react";
import { useCart } from "../context/CartContext";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "./ui/sheet";

const navLinks = [
  { to: "/", label: "Beranda" },
  { to: "/catalog", label: "Katalog" },
  { to: "/admin/login", label: "Admin" },
];

export const Header = () => {
  const { count } = useCart();
  const location = useLocation();

  return (
    <header
      data-testid="site-header"
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/85 border-b border-[#E2E8F0]"
    >
      <div className="satci-container h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" data-testid="logo-home-link">
          <div className="w-9 h-9 bg-[#000080] flex items-center justify-center">
            <span className="font-display font-black text-white text-lg">S</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-black text-[#000080] text-xl tracking-tight">
              SATCI
            </span>
            <span className="text-[10px] text-[#475569] uppercase tracking-widest">
              Custom Case
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              data-testid={`nav-${link.label.toLowerCase()}`}
              className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
                location.pathname === link.to
                  ? "text-[#000080]"
                  : "text-[#0A0F1A] hover:text-[#000080]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            data-testid="cart-icon-link"
            className="relative p-2 hover:bg-[#F8FAFC] transition-colors"
          >
            <ShoppingBag className="w-5 h-5 text-[#0A0F1A]" />
            {count > 0 && (
              <span
                data-testid="cart-count-badge"
                className="absolute -top-1 -right-1 bg-[#000080] text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center"
              >
                {count}
              </span>
            )}
          </Link>

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <button
                data-testid="mobile-menu-trigger"
                className="p-2 hover:bg-[#F8FAFC]"
              >
                <Menu className="w-5 h-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-white">
              <nav className="flex flex-col gap-6 mt-12">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                    className="text-lg font-display font-bold text-[#0A0F1A] hover:text-[#000080]"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
