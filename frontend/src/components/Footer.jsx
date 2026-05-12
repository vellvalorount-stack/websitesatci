import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook } from "lucide-react";

export const Footer = () => {
  return (
    <footer data-testid="site-footer" className="bg-[#0A0F1A] text-white mt-24">
      <div className="satci-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-[#87CEEB] flex items-center justify-center">
                <span className="font-display font-black text-[#000080] text-lg">S</span>
              </div>
              <span className="font-display font-black text-2xl tracking-tight">SATCI</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              PT Satuan Cipta Indonesia. Wujudkan gaya melalui casing HP custom
              yang dicetak presisi untuk perangkat favorit Anda.
            </p>
          </div>
          <div className="md:col-span-3">
            <h4 className="font-display font-bold uppercase tracking-wider text-sm mb-4">
              Shop
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/catalog" className="hover:text-[#87CEEB]">Katalog</Link></li>
              <li><Link to="/cart" className="hover:text-[#87CEEB]">Keranjang</Link></li>
            </ul>
          </div>
          <div className="md:col-span-4">
            <h4 className="font-display font-bold uppercase tracking-wider text-sm mb-4">
              Kontak
            </h4>
            <p className="text-sm text-slate-400 mb-3">
              hello@satci.id<br />
              +62 21 1234 5678
            </p>
            <div className="flex gap-4">
              <Instagram className="w-4 h-4 hover:text-[#87CEEB] cursor-pointer" />
              <Twitter className="w-4 h-4 hover:text-[#87CEEB] cursor-pointer" />
              <Facebook className="w-4 h-4 hover:text-[#87CEEB] cursor-pointer" />
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col md:flex-row justify-between text-xs text-slate-500">
          <span>© 2026 PT Satuan Cipta Indonesia. Semua hak dilindungi.</span>
          <span>Made with precision in Jakarta</span>
        </div>
      </div>
    </footer>
  );
};
