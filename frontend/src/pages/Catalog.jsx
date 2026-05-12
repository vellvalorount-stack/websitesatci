import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { api, formatIDR } from "../lib/api";
import { ArrowRight, PackageX } from "lucide-react";
import { PHONE_MODELS, ALL_BRANDS } from "../lib/phoneModels";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const ALL_MATERIALS = ["Softcase", "Hardcase", "Glass Case"];

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("all");
  const [material, setMaterial] = useState("all");
  const [model, setModel] = useState("all");

  // Reset model when brand changes
  useEffect(() => {
    setModel("all");
  }, [brand]);

  useEffect(() => {
    setLoading(true);
    api
      .get("/products", { params: { brand, material, model } })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [brand, material, model]);

  const modelOptions = brand !== "all" ? PHONE_MODELS[brand] || [] : [];

  return (
    <Layout>
      <section className="satci-container py-12 lg:py-16">
        <div className="border-b border-[#E2E8F0] pb-10">
          <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#000080]">Storefront</span>
          <h1 className="font-display font-black text-4xl lg:text-6xl text-[#0A0F1A] mt-3 tracking-tight">
            Katalog Casing
          </h1>
          <p className="text-[#475569] mt-3 max-w-xl">
            Pilih merek, tipe HP, dan jenis bahan casing yang Anda inginkan. Klik produk untuk membuka desainer custom.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-10 space-y-5">
          <FilterGroup
            label="Merek HP"
            options={[{ v: "all", l: "Semua" }, ...ALL_BRANDS.map((b) => ({ v: b, l: b }))]}
            value={brand}
            onChange={setBrand}
            testid="brand"
          />
          <FilterGroup
            label="Bahan Casing"
            options={[{ v: "all", l: "Semua" }, ...ALL_MATERIALS.map((m) => ({ v: m, l: m }))]}
            value={material}
            onChange={setMaterial}
            testid="material"
          />

          {/* Model filter - only show when a specific brand is selected */}
          {brand !== "all" && modelOptions.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3" data-testid="filter-model-group">
              <span className="text-xs uppercase font-bold tracking-wider text-[#475569] sm:w-32">
                Tipe HP
              </span>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger
                  data-testid="filter-model-select"
                  className="rounded-none w-full sm:w-72 border-[#E2E8F0] focus:ring-[#000080]"
                >
                  <SelectValue placeholder="Pilih tipe HP" />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  <SelectItem value="all">Semua tipe</SelectItem>
                  {modelOptions.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Grid */}
        <div data-testid="products-grid" className="mt-12">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-[#F8FAFC] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div data-testid="empty-products" className="py-24 text-center border border-dashed border-[#E2E8F0]">
              <PackageX className="w-10 h-10 text-[#475569] mx-auto mb-4" />
              <p className="text-[#475569] font-semibold">Belum ada produk yang cocok dengan filter ini.</p>
              <p className="text-sm text-[#475569] mt-2">Admin dapat menambahkan produk melalui dashboard admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
              {products.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  data-testid={`product-card-${p.id}`}
                  className="group block"
                >
                  <div className="aspect-[3/4] bg-[#F8FAFC] overflow-hidden relative">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#87CEEB]">
                        <span className="font-display text-7xl font-black">S</span>
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-[#000080] text-white px-4 py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                      Desain Sekarang <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#475569] mb-1">
                        {p.brand} · {p.model} · {p.material}
                      </div>
                      <div className="font-display font-bold text-[#0A0F1A] leading-tight">
                        {p.name}
                      </div>
                    </div>
                    <div className="text-[#000080] font-bold whitespace-nowrap text-sm">
                      {formatIDR(p.price)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}

const FilterGroup = ({ label, options, value, onChange, testid }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
    <span className="text-xs uppercase font-bold tracking-wider text-[#475569] sm:w-32">
      {label}
    </span>
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.v}
          data-testid={`filter-${testid}-${o.v}`}
          onClick={() => onChange(o.v)}
          className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors border ${
            value === o.v
              ? "bg-[#000080] text-white border-[#000080]"
              : "bg-white text-[#0A0F1A] border-[#E2E8F0] hover:border-[#000080]"
          }`}
        >
          {o.l}
        </button>
      ))}
    </div>
  </div>
);
