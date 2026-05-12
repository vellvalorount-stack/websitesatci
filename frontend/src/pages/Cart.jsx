import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout";
import { useCart } from "../context/CartContext";
import { formatIDR } from "../lib/api";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal } = useCart();
  const navigate = useNavigate();
  const shipping = items.length > 0 ? 15000 : 0;
  const total = subtotal + shipping;

  return (
    <Layout>
      <section className="satci-container py-12 lg:py-16">
        <div className="border-b border-[#E2E8F0] pb-8">
          <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#000080]">Keranjang</span>
          <h1 className="font-display font-black text-4xl lg:text-6xl text-[#0A0F1A] mt-3 tracking-tight">
            Pesanan Anda
          </h1>
        </div>

        {items.length === 0 ? (
          <div data-testid="empty-cart" className="py-24 text-center border border-dashed border-[#E2E8F0] mt-10">
            <ShoppingBag className="w-10 h-10 text-[#475569] mx-auto mb-4" />
            <p className="text-[#475569] font-semibold">Keranjang Anda kosong.</p>
            <Link to="/catalog">
              <Button className="mt-6 satci-btn-primary rounded-none px-8 py-6" data-testid="empty-cart-cta">
                Mulai Belanja
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10">
            <div className="lg:col-span-8 space-y-4" data-testid="cart-items">
              {items.map((item) => (
                <div
                  key={item.cart_id}
                  data-testid={`cart-item-${item.cart_id}`}
                  className="flex gap-5 p-5 border border-[#E2E8F0] bg-white"
                >
                  <div className="w-24 h-32 sm:w-28 sm:h-36 bg-[#F8FAFC] flex-shrink-0 overflow-hidden relative border border-[#E2E8F0]">
                    {item.design_image && (
                      <img src={item.design_image} alt="Desain" className="absolute inset-0 w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 border-[6px] border-[#0A0F1A] rounded-2xl pointer-events-none" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="text-[10px] uppercase tracking-wider text-[#475569]">
                      {item.brand} · {item.material}
                    </div>
                    <div className="font-display font-bold text-[#0A0F1A] mt-1 line-clamp-2">
                      {item.product_name}
                    </div>
                    <div className="text-xs text-[#475569] mt-1">Model: {item.model}</div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-[#E2E8F0]">
                        <button
                          data-testid={`cart-qty-dec-${item.cart_id}`}
                          onClick={() => updateQuantity(item.cart_id, item.quantity - 1)}
                          className="w-9 h-9 hover:bg-[#F8FAFC]"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          data-testid={`cart-qty-inc-${item.cart_id}`}
                          onClick={() => updateQuantity(item.cart_id, item.quantity + 1)}
                          className="w-9 h-9 hover:bg-[#F8FAFC]"
                        >
                          +
                        </button>
                      </div>
                      <div className="font-bold text-[#000080]">
                        {formatIDR(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                  <button
                    data-testid={`cart-remove-${item.cart_id}`}
                    onClick={() => removeItem(item.cart_id)}
                    className="text-[#475569] hover:text-red-600 self-start"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="lg:col-span-4">
              <div data-testid="cart-summary" className="border border-[#E2E8F0] bg-[#F8FAFC] p-6 lg:sticky lg:top-28">
                <h2 className="font-display font-bold text-2xl text-[#0A0F1A]">Ringkasan</h2>
                <div className="mt-6 space-y-3 text-sm">
                  <SummaryRow label="Subtotal" value={formatIDR(subtotal)} />
                  <SummaryRow label="Ongkos Kirim" value={formatIDR(shipping)} />
                  <div className="border-t border-[#E2E8F0] pt-3 mt-3 flex justify-between">
                    <span className="font-bold uppercase tracking-wider">Total</span>
                    <span data-testid="cart-total" className="font-display font-black text-2xl text-[#000080]">
                      {formatIDR(total)}
                    </span>
                  </div>
                </div>
                <Button
                  data-testid="checkout-btn"
                  onClick={() => navigate("/checkout")}
                  className="mt-6 w-full satci-btn-primary rounded-none py-6"
                >
                  Lanjut ke Checkout <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Link to="/catalog" className="block text-center mt-4 text-xs uppercase tracking-wider font-bold text-[#475569] hover:text-[#000080]">
                  Lanjut Belanja
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </Layout>
  );
}

const SummaryRow = ({ label, value }) => (
  <div className="flex justify-between">
    <span className="text-[#475569]">{label}</span>
    <span className="font-semibold text-[#0A0F1A]">{value}</span>
  </div>
);
