import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "../components/Layout";
import { api, formatIDR } from "../lib/api";
import { CheckCircle2, Package } from "lucide-react";
import { Button } from "../components/ui/button";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <Layout>
        <div className="satci-container py-20"><div className="h-96 bg-[#F8FAFC] animate-pulse" /></div>
      </Layout>
    );
  if (!order)
    return (
      <Layout>
        <div className="satci-container py-20 text-center text-[#475569]">Pesanan tidak ditemukan.</div>
      </Layout>
    );

  return (
    <Layout>
      <section className="satci-container py-12 lg:py-20" data-testid="order-confirmation">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 bg-[#000080] mx-auto flex items-center justify-center mb-6">
            <CheckCircle2 className="w-8 h-8 text-[#87CEEB]" />
          </div>
          <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#000080]">Pesanan Dibuat</span>
          <h1 className="font-display font-black text-4xl lg:text-6xl text-[#0A0F1A] mt-3 tracking-tight">
            Terima Kasih!
          </h1>
          <p className="text-[#475569] mt-4">
            Pesanan Anda telah kami terima. Silakan simpan nomor pesanan di bawah ini.
          </p>
          <div className="mt-8 border border-[#E2E8F0] bg-[#F8FAFC] p-6">
            <div className="text-xs uppercase tracking-wider text-[#475569]">Nomor Pesanan</div>
            <div data-testid="order-number" className="font-display font-black text-2xl text-[#000080] mt-1">
              {order.order_number}
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mt-12 border border-[#E2E8F0]">
          <div className="bg-[#0A0F1A] text-white p-5 flex justify-between items-center">
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Package className="w-4 h-4" /> Detail Pesanan
            </h2>
            <span className="text-xs uppercase tracking-wider text-[#87CEEB]">Status: {order.status}</span>
          </div>
          <div className="p-6 space-y-4">
            {order.items.map((i, idx) => (
              <div key={idx} className="flex gap-4 pb-4 border-b border-[#E2E8F0] last:border-0">
                <div className="w-16 h-20 bg-[#F8FAFC] flex-shrink-0 overflow-hidden border border-[#E2E8F0] relative">
                  {i.design_image && <img src={i.design_image} alt="" className="absolute inset-0 w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <div className="text-[10px] uppercase text-[#475569]">{i.brand} · {i.material}</div>
                  <div className="font-bold text-[#0A0F1A]">{i.product_name}</div>
                  <div className="text-xs text-[#475569] mt-1">{i.quantity} × {formatIDR(i.price)}</div>
                </div>
                <div className="font-bold text-[#000080]">{formatIDR(i.price * i.quantity)}</div>
              </div>
            ))}
            <div className="pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#475569]">Subtotal</span><span>{formatIDR(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[#475569]">Ongkos Kirim</span><span>{formatIDR(order.shipping)}</span></div>
              <div className="flex justify-between border-t border-[#E2E8F0] pt-3"><span className="font-bold uppercase">Total</span><span className="font-display font-black text-xl text-[#000080]">{formatIDR(order.total)}</span></div>
            </div>
          </div>
        </div>

        <div className="text-center mt-10">
          <Link to="/catalog">
            <Button className="satci-btn-primary rounded-none px-8 py-6" data-testid="continue-shopping">
              Lanjut Belanja
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
