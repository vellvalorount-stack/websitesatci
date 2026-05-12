import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { api, formatIDR } from "../lib/api";
import { Button } from "../components/ui/button";
import { Slider } from "../components/ui/slider";
import { Upload, ShoppingBag, ArrowLeft, RotateCcw, Smartphone } from "lucide-react";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const fileRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [designImage, setDesignImage] = useState("");
  const [scale, setScale] = useState([100]);
  const [offsetX, setOffsetX] = useState([0]);
  const [offsetY, setOffsetY] = useState([0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch(() => toast.error("Produk tidak ditemukan"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 4MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDesignImage(reader.result);
      toast.success("Desain berhasil diunggah");
    };
    reader.readAsDataURL(f);
  };

  const resetDesign = () => {
    setDesignImage("");
    setScale([100]);
    setOffsetX([0]);
    setOffsetY([0]);
  };

  const handleAddToCart = () => {
    if (!designImage) {
      toast.error("Silakan unggah desain terlebih dahulu");
      return;
    }
    addItem({
      product_id: product.id,
      product_name: product.name,
      brand: product.brand,
      model: product.model,
      material: product.material,
      price: product.price,
      quantity,
      design_image: designImage,
    });
    toast.success("Ditambahkan ke keranjang");
    navigate("/cart");
  };

  if (loading) {
    return (
      <Layout>
        <div className="satci-container py-20">
          <div className="h-96 bg-[#F8FAFC] animate-pulse" />
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="satci-container py-20 text-center">
          <p className="text-[#475569]">Produk tidak ditemukan.</p>
          <Link to="/catalog" className="text-[#000080] underline">Kembali ke katalog</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="satci-container py-10 lg:py-16">
        <Link
          to="/catalog"
          data-testid="back-to-catalog"
          className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-wider text-[#475569] hover:text-[#000080] mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke katalog
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* CANVAS PREVIEW */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div
              data-testid="customizer-canvas"
              className="relative aspect-[3/4] bg-[#F8FAFC] overflow-hidden border border-[#E2E8F0]"
            >
              <div className="absolute inset-0 hero-glow opacity-60" />
              {/* Layer 1: Phone outline / case base */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-[58%] h-[78%] rounded-[36px] border-[3px] border-[#0A0F1A] bg-white overflow-hidden">
                  {/* Layer 2: User Design (clipped to case) */}
                  {designImage && (
                    <img
                      src={designImage}
                      alt="Desain Anda"
                      className="absolute top-1/2 left-1/2 max-w-none object-cover"
                      style={{
                        width: `${scale[0]}%`,
                        height: `${scale[0]}%`,
                        transform: `translate(calc(-50% + ${offsetX[0]}px), calc(-50% + ${offsetY[0]}px))`,
                      }}
                    />
                  )}
                  {!designImage && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#475569]">
                      <Smartphone className="w-12 h-12 mb-3 opacity-40" />
                      <span className="text-xs uppercase tracking-wider font-bold">Preview desain Anda di sini</span>
                    </div>
                  )}

                  {/* Camera cutout overlay */}
                  <div className="absolute top-6 left-1/2 -translate-x-1/2 w-16 h-16 rounded-2xl border-2 border-[#0A0F1A]/60 bg-[#0A0F1A]/15 backdrop-blur-sm flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-[#0A0F1A]/60" />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 bg-white px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold text-[#000080] border border-[#E2E8F0]">
                Live Preview
              </div>
            </div>
            {designImage && (
              <button
                onClick={resetDesign}
                data-testid="reset-design"
                className="mt-4 inline-flex items-center gap-2 text-xs uppercase font-bold tracking-wider text-[#475569] hover:text-[#000080]"
              >
                <RotateCcw className="w-3 h-3" /> Reset Desain
              </button>
            )}
          </div>

          {/* CONTROLS */}
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-[#000080] font-bold mb-3">
              {product.brand} · {product.material}
            </div>
            <h1 className="font-display font-black text-3xl lg:text-5xl text-[#0A0F1A] tracking-tight leading-tight">
              {product.name}
            </h1>
            <div className="text-3xl font-display font-bold text-[#000080] mt-6">
              {formatIDR(product.price)}
            </div>
            <p className="mt-6 text-[#475569] leading-relaxed">
              {product.description || "Casing premium dengan cetak presisi UV-print. Tahan gores, tidak luntur, dan pas di model HP Anda."}
            </p>

            {/* Specs */}
            <div className="mt-8 grid grid-cols-3 border border-[#E2E8F0]">
              <Spec label="Model" value={product.model} />
              <Spec label="Bahan" value={product.material} />
              <Spec label="Stok" value={product.stock} last />
            </div>

            {/* Upload */}
            <div className="mt-10">
              <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-3">
                1. Unggah Desain Anda
              </h3>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
                data-testid="design-upload-input"
              />
              <button
                onClick={() => fileRef.current?.click()}
                data-testid="design-upload-btn"
                className="w-full border-2 border-dashed border-[#87CEEB] bg-[#87CEEB]/10 hover:bg-[#87CEEB]/20 transition-colors py-10 flex flex-col items-center gap-3"
              >
                <Upload className="w-7 h-7 text-[#000080]" />
                <div className="text-center">
                  <div className="font-bold text-[#000080] uppercase tracking-wider text-sm">
                    {designImage ? "Ganti Desain" : "Pilih File Gambar"}
                  </div>
                  <div className="text-xs text-[#475569] mt-1">JPG, PNG, WEBP · maks 4MB</div>
                </div>
              </button>
            </div>

            {/* Adjustments */}
            {designImage && (
              <div className="mt-8" data-testid="design-controls">
                <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-4">
                  2. Atur Posisi & Ukuran
                </h3>
                <div className="space-y-5">
                  <ControlSlider label="Ukuran" value={scale} onChange={setScale} min={50} max={200} testid="scale" />
                  <ControlSlider label="Geser Horizontal" value={offsetX} onChange={setOffsetX} min={-80} max={80} testid="offset-x" />
                  <ControlSlider label="Geser Vertikal" value={offsetY} onChange={setOffsetY} min={-100} max={100} testid="offset-y" />
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-10">
              <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-3">
                3. Jumlah
              </h3>
              <div className="flex items-center border border-[#E2E8F0] w-fit">
                <button
                  data-testid="qty-decrease"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 hover:bg-[#F8FAFC] font-bold text-lg"
                >
                  −
                </button>
                <span data-testid="qty-value" className="w-14 text-center font-bold">{quantity}</span>
                <button
                  data-testid="qty-increase"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 hover:bg-[#F8FAFC] font-bold text-lg"
                >
                  +
                </button>
              </div>
            </div>

            <Button
              data-testid="add-to-cart-btn"
              onClick={handleAddToCart}
              size="lg"
              className="mt-10 w-full satci-btn-primary rounded-none py-7"
            >
              <ShoppingBag className="w-4 h-4 mr-2" /> Tambahkan ke Keranjang
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}

const Spec = ({ label, value, last }) => (
  <div className={`p-4 ${!last ? "border-r border-[#E2E8F0]" : ""}`}>
    <div className="text-[10px] uppercase tracking-wider text-[#475569] mb-1">{label}</div>
    <div className="font-bold text-[#0A0F1A] text-sm">{value}</div>
  </div>
);

const ControlSlider = ({ label, value, onChange, min, max, testid }) => (
  <div>
    <div className="flex justify-between mb-2 text-xs uppercase font-bold tracking-wider text-[#475569]">
      <span>{label}</span>
      <span data-testid={`slider-${testid}-value`} className="text-[#000080]">{value[0]}</span>
    </div>
    <Slider
      data-testid={`slider-${testid}`}
      value={value}
      onValueChange={onChange}
      min={min}
      max={max}
      step={1}
    />
  </div>
);
