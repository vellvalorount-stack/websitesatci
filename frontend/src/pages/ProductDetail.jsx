import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { api, formatIDR } from "../lib/api";
import { Button } from "../components/ui/button";
import { Slider } from "../components/ui/slider";
import {
  Upload,
  ShoppingBag,
  ArrowLeft,
  RotateCcw,
  Smartphone,
  Palette,
  ImagePlus,
  Check,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";

const MAX_FILE_SIZE = 4 * 1024 * 1024;

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const fileRef = useRef(null);
  const canvasAreaRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Flow state
  const [designSource, setDesignSource] = useState(null); // 'satci' | 'custom' | null
  const [designImage, setDesignImage] = useState(""); // base64 or URL
  const [designIsTemplate, setDesignIsTemplate] = useState(false);

  // Canvas transform
  const [scale, setScale] = useState([100]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [isDropTarget, setIsDropTarget] = useState(false);

  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch(() => toast.error("Produk tidak ditemukan"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("File harus berupa gambar");
      return;
    }
    if (f.size > MAX_FILE_SIZE) {
      toast.error("Ukuran file maksimal 4MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDesignImage(reader.result);
      setDesignIsTemplate(false);
      setOffset({ x: 0, y: 0 });
      setScale([100]);
      toast.success("Desain berhasil diunggah");
    };
    reader.readAsDataURL(f);
  };

  const handleFileInput = (e) => handleFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDropTarget(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const selectTemplate = (url) => {
    setDesignImage(url);
    setDesignIsTemplate(true);
    setOffset({ x: 0, y: 0 });
    setScale([100]);
    toast.success("Template dipilih");
  };

  const resetDesign = () => {
    setDesignImage("");
    setDesignIsTemplate(false);
    setScale([100]);
    setOffset({ x: 0, y: 0 });
  };

  const resetSource = () => {
    setDesignSource(null);
    resetDesign();
  };

  // Drag handlers on canvas
  const onPointerDown = (e) => {
    if (!designImage) return;
    setIsDragging(true);
    const pt = e.touches ? e.touches[0] : e;
    setDragStart({ x: pt.clientX - offset.x, y: pt.clientY - offset.y });
  };

  const onPointerMove = (e) => {
    if (!isDragging || !dragStart) return;
    e.preventDefault();
    const pt = e.touches ? e.touches[0] : e;
    const newX = pt.clientX - dragStart.x;
    const newY = pt.clientY - dragStart.y;
    // Clamp within reasonable bounds
    setOffset({
      x: Math.max(-120, Math.min(120, newX)),
      y: Math.max(-150, Math.min(150, newY)),
    });
  };

  const onPointerUp = () => {
    setIsDragging(false);
    setDragStart(null);
  };

  // Convert template URL to base64 for cart (so cart shows preview even offline)
  const fetchAsDataUrl = async (url) => {
    try {
      const r = await fetch(url, { mode: "cors" });
      const blob = await r.blob();
      return await new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = reject;
        fr.readAsDataURL(blob);
      });
    } catch {
      return url; // fallback to URL string
    }
  };

  const handleAddToCart = async () => {
    if (!designImage) {
      toast.error("Silakan pilih atau unggah desain terlebih dahulu");
      return;
    }
    const finalImage = designIsTemplate ? await fetchAsDataUrl(designImage) : designImage;
    addItem({
      product_id: product.id,
      product_name: product.name,
      brand: product.brand,
      model: product.model,
      material: product.material,
      price: product.price,
      quantity,
      design_image: finalImage,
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

  const hasTemplates = (product.template_designs || []).length > 0;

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
              ref={canvasAreaRef}
              data-testid="customizer-canvas"
              onDragOver={(e) => {
                e.preventDefault();
                if (designSource === "custom") setIsDropTarget(true);
              }}
              onDragLeave={() => setIsDropTarget(false)}
              onDrop={handleDrop}
              className={`relative aspect-[3/4] bg-[#F8FAFC] overflow-hidden border-2 transition-colors ${
                isDropTarget ? "border-[#000080] bg-[#87CEEB]/20" : "border-[#E2E8F0]"
              }`}
            >
              <div className="absolute inset-0 hero-glow opacity-60 pointer-events-none" />

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-[58%] h-[78%] rounded-[36px] border-[3px] border-[#0A0F1A] bg-white overflow-hidden">
                  {designImage ? (
                    <img
                      src={designImage}
                      alt="Desain Anda"
                      draggable={false}
                      onMouseDown={onPointerDown}
                      onMouseMove={onPointerMove}
                      onMouseUp={onPointerUp}
                      onMouseLeave={onPointerUp}
                      onTouchStart={onPointerDown}
                      onTouchMove={onPointerMove}
                      onTouchEnd={onPointerUp}
                      className={`absolute top-1/2 left-1/2 max-w-none object-cover select-none ${
                        isDragging ? "cursor-grabbing" : "cursor-grab"
                      }`}
                      style={{
                        width: `${scale[0]}%`,
                        height: `${scale[0]}%`,
                        transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                        touchAction: "none",
                      }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#475569] p-6 text-center">
                      <Smartphone className="w-12 h-12 mb-3 opacity-40" />
                      <span className="text-xs uppercase tracking-wider font-bold">
                        Preview desain Anda di sini
                      </span>
                      {designSource === "custom" && (
                        <span className="text-[10px] text-[#000080] mt-3">
                          Tarik gambar ke sini untuk upload
                        </span>
                      )}
                    </div>
                  )}

                  {/* Camera cutout */}
                  <div className="absolute top-6 left-1/2 -translate-x-1/2 w-16 h-16 rounded-2xl border-2 border-[#0A0F1A]/60 bg-[#0A0F1A]/15 backdrop-blur-sm flex items-center justify-center pointer-events-none">
                    <div className="w-6 h-6 rounded-full bg-[#0A0F1A]/60" />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 bg-white px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold text-[#000080] border border-[#E2E8F0]">
                Live Preview
              </div>
              {designImage && (
                <div className="absolute top-4 right-4 bg-[#000080] text-white px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold">
                  Drag gambar untuk geser
                </div>
              )}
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
              {product.description ||
                "Casing premium dengan cetak presisi UV-print. Tahan gores, tidak luntur, dan pas di model HP Anda."}
            </p>

            <div className="mt-8 grid grid-cols-3 border border-[#E2E8F0]">
              <Spec label="Model" value={product.model} />
              <Spec label="Bahan" value={product.material} />
              <Spec label="Stok" value={product.stock} last />
            </div>

            {/* STEP 1: Pilih Sumber Desain */}
            <div className="mt-10">
              <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-4">
                1. Pilih Sumber Desain
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SourceCard
                  testid="source-satci"
                  active={designSource === "satci"}
                  disabled={!hasTemplates}
                  onClick={() => {
                    if (hasTemplates) {
                      setDesignSource("satci");
                      resetDesign();
                    }
                  }}
                  icon={Palette}
                  title="Template SATCI"
                  body={
                    hasTemplates
                      ? `${product.template_designs.length} template tersedia`
                      : "Belum ada template untuk produk ini"
                  }
                />
                <SourceCard
                  testid="source-custom"
                  active={designSource === "custom"}
                  onClick={() => {
                    setDesignSource("custom");
                    resetDesign();
                  }}
                  icon={ImagePlus}
                  title="Desain Sendiri"
                  body="Upload gambar dari perangkat Anda"
                />
              </div>
              {designSource && (
                <button
                  onClick={resetSource}
                  className="mt-3 text-xs uppercase tracking-wider font-bold text-[#475569] hover:text-[#000080]"
                  data-testid="change-source"
                >
                  Ubah pilihan
                </button>
              )}
            </div>

            {/* STEP 2: Pilih Template */}
            {designSource === "satci" && (
              <div className="mt-8" data-testid="template-picker">
                <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-3">
                  2. Pilih Template
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {product.template_designs.map((url, i) => (
                    <button
                      key={i}
                      data-testid={`template-${i}`}
                      onClick={() => selectTemplate(url)}
                      className={`relative aspect-square border-2 overflow-hidden transition-all ${
                        designImage === url
                          ? "border-[#000080] ring-2 ring-[#000080]/30"
                          : "border-[#E2E8F0] hover:border-[#87CEEB]"
                      }`}
                    >
                      <img src={url} alt={`Template ${i + 1}`} className="w-full h-full object-cover" />
                      {designImage === url && (
                        <div className="absolute top-1 right-1 w-5 h-5 bg-[#000080] flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Upload Custom */}
            {designSource === "custom" && (
              <div className="mt-8">
                <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-3">
                  2. Drag & Drop / Pilih File
                </h3>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                  data-testid="design-upload-input"
                />
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDropTarget(true);
                  }}
                  onDragLeave={() => setIsDropTarget(false)}
                  onDrop={handleDrop}
                  data-testid="design-upload-zone"
                  className={`cursor-pointer border-2 border-dashed py-10 flex flex-col items-center gap-3 transition-colors ${
                    isDropTarget
                      ? "border-[#000080] bg-[#000080]/5"
                      : "border-[#87CEEB] bg-[#87CEEB]/10 hover:bg-[#87CEEB]/20"
                  }`}
                >
                  <Upload className="w-7 h-7 text-[#000080]" />
                  <div className="text-center">
                    <div className="font-bold text-[#000080] uppercase tracking-wider text-sm">
                      {designImage ? "Ganti Desain" : "Tarik file ke sini atau klik untuk pilih"}
                    </div>
                    <div className="text-xs text-[#475569] mt-1">JPG, PNG, WEBP · maks 4MB</div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Atur ukuran */}
            {designImage && (
              <div className="mt-8" data-testid="design-controls">
                <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-2">
                  3. Sesuaikan Ukuran
                </h3>
                <p className="text-xs text-[#475569] mb-4">
                  Geser gambar langsung di preview untuk posisi yang Anda inginkan, lalu atur ukurannya di bawah ini.
                </p>
                <div className="flex justify-between mb-2 text-xs uppercase font-bold tracking-wider text-[#475569]">
                  <span>Ukuran Gambar</span>
                  <span data-testid="slider-scale-value" className="text-[#000080]">{scale[0]}%</span>
                </div>
                <Slider
                  data-testid="slider-scale"
                  value={scale}
                  onValueChange={setScale}
                  min={50}
                  max={200}
                  step={1}
                />
              </div>
            )}

            {/* STEP 4: Qty */}
            <div className="mt-10">
              <h3 className="font-display font-bold text-lg text-[#0A0F1A] mb-3">
                {designImage ? "4." : "3."} Jumlah
              </h3>
              <div className="flex items-center border border-[#E2E8F0] w-fit">
                <button
                  data-testid="qty-decrease"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 hover:bg-[#F8FAFC] font-bold text-lg"
                >
                  −
                </button>
                <span data-testid="qty-value" className="w-14 text-center font-bold">
                  {quantity}
                </span>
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

const SourceCard = ({ testid, active, disabled, onClick, icon: Icon, title, body }) => (
  <button
    data-testid={testid}
    onClick={onClick}
    disabled={disabled}
    className={`text-left p-5 border-2 transition-all ${
      disabled
        ? "opacity-40 cursor-not-allowed border-[#E2E8F0]"
        : active
        ? "border-[#000080] bg-[#000080]/5"
        : "border-[#E2E8F0] hover:border-[#000080]/40"
    }`}
  >
    <Icon className={`w-5 h-5 mb-3 ${active ? "text-[#000080]" : "text-[#475569]"}`} />
    <div className={`font-display font-bold text-sm ${active ? "text-[#000080]" : "text-[#0A0F1A]"}`}>
      {title}
    </div>
    <div className="text-xs text-[#475569] mt-1 leading-snug">{body}</div>
  </button>
);
