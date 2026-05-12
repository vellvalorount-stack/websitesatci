import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Upload, Truck, ShieldCheck } from "lucide-react";
import { Layout } from "../components/Layout";
import { Button } from "../components/ui/button";

const features = [
  {
    icon: Upload,
    title: "Upload Desain Anda",
    body: "Unggah karya, foto, atau ilustrasi favorit. Preview real-time di mockup casing.",
  },
  {
    icon: Sparkles,
    title: "Cetak Berkualitas",
    body: "Cetak presisi UV-printing dengan warna tajam tahan gores dan tidak luntur.",
  },
  {
    icon: Truck,
    title: "Pengiriman Cepat",
    body: "Proses produksi 1-3 hari kerja, dikirim ke seluruh Indonesia via kurir tepercaya.",
  },
  {
    icon: ShieldCheck,
    title: "Garansi Kualitas",
    body: "Tidak puas dengan hasil cetak? Kami ganti casing baru tanpa pertanyaan.",
  },
];

export default function Home() {
  return (
    <Layout>
      {/* HERO */}
      <section data-testid="hero-section" className="relative overflow-hidden">
        <div className="absolute inset-0 hero-glow" aria-hidden />
        <div className="satci-container relative grid grid-cols-1 lg:grid-cols-12 gap-12 py-16 lg:py-28 items-center">
          <div className="lg:col-span-7 animate-fade-up">
            <span className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-[0.2em] text-[#000080] mb-6 bg-[#87CEEB]/30 px-3 py-1.5">
              <Sparkles className="w-3 h-3" />
              PT Satuan Cipta Indonesia
            </span>
            <h1
              data-testid="hero-heading"
              className="font-display font-black text-[#0A0F1A] text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight"
            >
              Create your <br />
              case with <br />
              <span className="text-[#000080]">your style</span>
              <span className="text-[#000080]">.</span>
            </h1>
            <p className="mt-8 text-lg text-[#475569] max-w-xl leading-relaxed">
              Casing HP custom yang dicetak presisi sesuai imajinasi Anda.
              Pilih model, unggah desain, lihat preview seketika—lalu kami
              kirim ke depan pintu Anda.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link to="/catalog">
                <Button
                  data-testid="hero-cta-design"
                  size="lg"
                  className="satci-btn-primary rounded-none px-8 py-7 text-sm group"
                >
                  Mulai Desain Sekarang
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/catalog">
                <Button
                  data-testid="hero-cta-catalog"
                  size="lg"
                  variant="outline"
                  className="satci-btn-outline rounded-none px-8 py-7 text-sm"
                >
                  Lihat Katalog
                </Button>
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 max-w-md">
              <div>
                <div className="font-display font-black text-3xl text-[#000080]">5K+</div>
                <div className="text-xs text-[#475569] uppercase tracking-wider mt-1">Casing Terkirim</div>
              </div>
              <div>
                <div className="font-display font-black text-3xl text-[#000080]">4.9</div>
                <div className="text-xs text-[#475569] uppercase tracking-wider mt-1">Rating Pembeli</div>
              </div>
              <div>
                <div className="font-display font-black text-3xl text-[#000080]">48H</div>
                <div className="text-xs text-[#475569] uppercase tracking-wider mt-1">Proses Produksi</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] max-w-md mx-auto">
              <div className="absolute inset-0 bg-[#87CEEB]/30 blur-3xl" />
              <img
                src="https://images.unsplash.com/photo-1585060544812-6b45742d762f?crop=entropy&cs=srgb&fm=jpg&q=85&w=900"
                alt="SATCI Custom Case"
                className="relative w-full h-full object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-white border border-[#E2E8F0] p-5 max-w-[220px] shadow-xl">
                <div className="text-xs uppercase tracking-wider text-[#475569] mb-1">Mulai Dari</div>
                <div className="font-display font-black text-3xl text-[#000080]">Rp 79.000</div>
                <div className="text-xs text-[#475569] mt-1">Free ongkir min. 2 pcs</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section data-testid="features-section" className="satci-section bg-[#F8FAFC] border-y border-[#E2E8F0]">
        <div className="satci-container">
          <div className="max-w-2xl">
            <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#000080]">Kenapa SATCI</span>
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-[#0A0F1A] mt-4 leading-tight">
              Dari sketsa Anda<br />menjadi kenyataan.
            </h2>
          </div>
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#E2E8F0] border border-[#E2E8F0]">
            {features.map((f, i) => (
              <div
                key={i}
                data-testid={`feature-${i}`}
                className="bg-white p-8 hover:bg-[#000080] hover:text-white transition-colors duration-300 group"
              >
                <f.icon className="w-7 h-7 text-[#000080] group-hover:text-[#87CEEB] mb-6" />
                <h3 className="font-display font-bold text-xl mb-2">{f.title}</h3>
                <p className="text-sm text-[#475569] group-hover:text-slate-300 leading-relaxed">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="satci-section">
        <div className="satci-container">
          <div className="bg-[#000080] text-white p-12 lg:p-20 grain-overlay relative overflow-hidden">
            <div className="max-w-2xl relative z-10">
              <h2 className="font-display font-black text-4xl lg:text-6xl leading-[1.05] tracking-tight">
                Siap mendesain<br />casing Anda?
              </h2>
              <p className="mt-6 text-slate-300 text-lg max-w-md">
                Pilih HP, unggah desain, preview—dan checkout. Sesederhana itu.
              </p>
              <Link to="/catalog" className="inline-block mt-10">
                <Button
                  data-testid="bottom-cta"
                  size="lg"
                  className="bg-[#87CEEB] text-[#000080] hover:bg-white rounded-none px-8 py-7 text-sm font-bold uppercase tracking-wider"
                >
                  Telusuri Katalog
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="absolute -right-10 -bottom-10 w-80 h-80 rounded-full bg-[#87CEEB]/20 blur-3xl" />
          </div>
        </div>
      </section>
    </Layout>
  );
}
