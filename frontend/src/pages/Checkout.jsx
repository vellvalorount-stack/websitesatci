import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { useCart } from "../context/CartContext";
import { api, formatIDR } from "../lib/api";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Building2, Wallet, Lock, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const shipping = items.length > 0 ? 15000 : 0;
  const total = subtotal + shipping;

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");

  const onChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Keranjang kosong");
      return;
    }
    for (const k of ["name", "email", "phone", "address", "city", "postal_code"]) {
      if (!form[k]) {
        toast.error("Mohon lengkapi semua data wajib");
        return;
      }
    }
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          product_id: i.product_id,
          product_name: i.product_name,
          brand: i.brand,
          model: i.model,
          material: i.material,
          price: i.price,
          quantity: i.quantity,
          design_image: i.design_image,
        })),
        customer: form,
        subtotal,
        shipping,
        total,
        payment_method: paymentMethod,
      };
      const r = await api.post("/orders", payload);
      clearCart();
      navigate(`/order/${r.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal membuat pesanan");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="satci-container py-20 text-center">
          <p className="text-[#475569] mb-4">Keranjang kosong. Tambahkan produk terlebih dahulu.</p>
          <Link to="/catalog" className="text-[#000080] font-bold underline">Ke Katalog</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <form onSubmit={submit} className="satci-container py-12 lg:py-16">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-wider text-[#475569] hover:text-[#000080] mb-6"
          data-testid="back-to-cart"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke keranjang
        </Link>
        <h1 className="font-display font-black text-4xl lg:text-6xl text-[#0A0F1A] tracking-tight">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10">
          <div className="lg:col-span-8 space-y-12">
            {/* Customer info */}
            <Section title="Data Pembeli" number="01">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field id="name" label="Nama Lengkap" value={form.name} onChange={onChange("name")} required />
                <Field id="email" label="Email" type="email" value={form.email} onChange={onChange("email")} required />
                <Field id="phone" label="No. Telepon" value={form.phone} onChange={onChange("phone")} required />
                <Field id="city" label="Kota" value={form.city} onChange={onChange("city")} required />
                <div className="sm:col-span-2">
                  <Label htmlFor="address" className="text-xs uppercase font-bold tracking-wider text-[#475569]">Alamat Lengkap *</Label>
                  <Textarea
                    id="address"
                    data-testid="checkout-address"
                    value={form.address}
                    onChange={onChange("address")}
                    required
                    className="mt-2 rounded-none border-[#E2E8F0] focus-visible:ring-[#000080]"
                  />
                </div>
                <Field id="postal_code" label="Kode Pos" value={form.postal_code} onChange={onChange("postal_code")} required />
                <div className="sm:col-span-2">
                  <Label htmlFor="notes" className="text-xs uppercase font-bold tracking-wider text-[#475569]">Catatan untuk Kurir (opsional)</Label>
                  <Textarea
                    id="notes"
                    data-testid="checkout-notes"
                    value={form.notes}
                    onChange={onChange("notes")}
                    className="mt-2 rounded-none border-[#E2E8F0] focus-visible:ring-[#000080]"
                  />
                </div>
              </div>
            </Section>

            {/* Payment */}
            <Section title="Metode Pembayaran" number="02">
              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                className="space-y-3"
                data-testid="payment-method-group"
              >
                <PaymentOption
                  value="bank_transfer"
                  selected={paymentMethod === "bank_transfer"}
                  icon={Building2}
                  title="Transfer Bank"
                  body="BCA, BNI, Mandiri, BRI - Verifikasi otomatis via Midtrans / Xendit"
                  testid="pay-bank"
                />
                <PaymentOption
                  value="ewallet"
                  selected={paymentMethod === "ewallet"}
                  icon={Wallet}
                  title="E-Wallet"
                  body="GoPay, OVO, DANA, ShopeePay"
                  testid="pay-ewallet"
                />
              </RadioGroup>
              <div className="mt-5 border border-[#87CEEB]/40 bg-[#87CEEB]/10 p-4 flex gap-3 items-start">
                <Lock className="w-4 h-4 text-[#000080] mt-0.5 flex-shrink-0" />
                <p className="text-xs text-[#475569] leading-relaxed">
                  <strong className="text-[#000080]">Mode Demo:</strong> Integrasi gerbang pembayaran (Midtrans/Xendit)
                  akan diaktifkan saat go-live. Klik "Buat Pesanan" untuk simulasi alur transaksi.
                </p>
              </div>
            </Section>
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-6 lg:sticky lg:top-28">
              <h2 className="font-display font-bold text-xl text-[#0A0F1A]">Ringkasan Pesanan</h2>
              <div className="mt-6 space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((i) => (
                  <div key={i.cart_id} className="flex gap-3 text-sm">
                    <div className="w-12 h-16 bg-white border border-[#E2E8F0] flex-shrink-0 overflow-hidden relative">
                      {i.design_image && <img src={i.design_image} alt="" className="absolute inset-0 w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] uppercase text-[#475569] tracking-wider">{i.brand} · {i.material}</div>
                      <div className="text-xs font-bold text-[#0A0F1A] truncate">{i.product_name}</div>
                      <div className="text-xs text-[#475569]">{i.quantity} × {formatIDR(i.price)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#E2E8F0] mt-5 pt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-[#475569]">Subtotal</span><span className="font-semibold">{formatIDR(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-[#475569]">Ongkos Kirim</span><span className="font-semibold">{formatIDR(shipping)}</span></div>
              </div>
              <div className="border-t border-[#E2E8F0] mt-4 pt-4 flex justify-between">
                <span className="font-bold uppercase tracking-wider text-sm">Total</span>
                <span data-testid="checkout-total" className="font-display font-black text-2xl text-[#000080]">
                  {formatIDR(total)}
                </span>
              </div>
              <Button
                type="submit"
                disabled={submitting}
                data-testid="place-order-btn"
                className="mt-6 w-full satci-btn-primary rounded-none py-6"
              >
                {submitting ? "Memproses..." : "Buat Pesanan"}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Layout>
  );
}

const Section = ({ title, number, children }) => (
  <div>
    <div className="flex items-baseline gap-4 mb-6">
      <span className="font-display font-black text-3xl text-[#87CEEB]">{number}</span>
      <h2 className="font-display font-bold text-2xl text-[#0A0F1A]">{title}</h2>
    </div>
    {children}
  </div>
);

const Field = ({ id, label, type = "text", value, onChange, required }) => (
  <div>
    <Label htmlFor={id} className="text-xs uppercase font-bold tracking-wider text-[#475569]">
      {label} {required && "*"}
    </Label>
    <Input
      id={id}
      data-testid={`checkout-${id}`}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      className="mt-2 rounded-none border-[#E2E8F0] focus-visible:ring-[#000080]"
    />
  </div>
);

const PaymentOption = ({ value, selected, icon: Icon, title, body, testid }) => (
  <label
    data-testid={testid}
    className={`flex items-start gap-4 p-5 cursor-pointer border transition-colors ${
      selected ? "border-[#000080] bg-[#000080]/5" : "border-[#E2E8F0] hover:border-[#000080]/40"
    }`}
  >
    <RadioGroupItem value={value} className="mt-1 border-[#000080] text-[#000080]" />
    <Icon className="w-6 h-6 text-[#000080] flex-shrink-0" />
    <div>
      <div className="font-bold text-[#0A0F1A]">{title}</div>
      <div className="text-xs text-[#475569] mt-1">{body}</div>
    </div>
  </label>
);
