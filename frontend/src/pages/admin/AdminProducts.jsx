import React, { useEffect, useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, formatIDR } from "../../lib/api";
import { useAdmin } from "../../context/AdminContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PHONE_MODELS, ALL_BRANDS } from "../../lib/phoneModels";

const BRANDS = ALL_BRANDS;
const MATERIALS = ["Softcase", "Hardcase", "Glass Case"];

const emptyForm = {
  name: "",
  brand: "Apple",
  model: PHONE_MODELS.Apple[0],
  material: "Softcase",
  price: 79000,
  image_url: "",
  description: "",
  stock: 100,
  template_designs_text: "",
};

export default function AdminProducts() {
  const { token } = useAdmin();
  const apiAuth = adminApi(token);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = () => {
    setLoading(true);
    apiAuth
      .get("/products")
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      brand: p.brand,
      model: p.model,
      material: p.material,
      price: p.price,
      image_url: p.image_url || "",
      description: p.description || "",
      stock: p.stock,
      template_designs_text: (p.template_designs || []).join("\n"),
    });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      const template_designs = form.template_designs_text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        name: form.name,
        brand: form.brand,
        model: form.model,
        material: form.material,
        image_url: form.image_url,
        description: form.description,
        price: parseInt(form.price),
        stock: parseInt(form.stock),
        template_designs,
      };
      if (editing) {
        await apiAuth.put(`/products/${editing.id}`, payload);
        toast.success("Produk diperbarui");
      } else {
        await apiAuth.post("/products", payload);
        toast.success("Produk ditambahkan");
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal menyimpan");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Hapus produk ini?")) return;
    try {
      await apiAuth.delete(`/products/${id}`);
      toast.success("Produk dihapus");
      fetchData();
    } catch {
      toast.error("Gagal menghapus");
    }
  };

  return (
    <AdminLayout title="Manajemen Produk">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm text-[#475569]">{products.length} produk</span>
        <Button
          data-testid="admin-add-product-btn"
          onClick={openCreate}
          className="satci-btn-primary rounded-none"
        >
          <Plus className="w-4 h-4 mr-2" /> Tambah Produk
        </Button>
      </div>

      <div className="bg-white border border-[#E2E8F0]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Merek</TableHead>
              <TableHead>Bahan</TableHead>
              <TableHead className="text-right">Harga</TableHead>
              <TableHead className="text-right">Template</TableHead>
              <TableHead className="text-right">Stok</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody data-testid="admin-products-table">
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Memuat...</TableCell></TableRow>
            ) : products.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-[#475569]">Belum ada produk. Klik "Tambah Produk".</TableCell></TableRow>
            ) : (
              products.map((p) => (
                <TableRow key={p.id} data-testid={`admin-product-row-${p.id}`}>
                  <TableCell>
                    <div className="font-bold text-[#0A0F1A]">{p.name}</div>
                    <div className="text-xs text-[#475569]">{p.model}</div>
                  </TableCell>
                  <TableCell>{p.brand}</TableCell>
                  <TableCell>{p.material}</TableCell>
                  <TableCell className="text-right font-bold text-[#000080]">{formatIDR(p.price)}</TableCell>
                  <TableCell className="text-right text-xs">{(p.template_designs || []).length}</TableCell>
                  <TableCell className="text-right">{p.stock}</TableCell>
                  <TableCell className="text-right">
                    <button
                      data-testid={`edit-product-${p.id}`}
                      onClick={() => openEdit(p)}
                      className="p-2 hover:bg-[#F8FAFC] mr-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      data-testid={`delete-product-${p.id}`}
                      onClick={() => del(p.id)}
                      className="p-2 hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? "Edit Produk" : "Tambah Produk Baru"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Nama Produk" required>
              <Input
                data-testid="product-form-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="rounded-none"
              />
            </FormField>
            <FormField label="Model HP" required>
              <Select
                value={form.model}
                onValueChange={(v) => setForm({ ...form, model: v })}
              >
                <SelectTrigger data-testid="product-form-model" className="rounded-none">
                  <SelectValue placeholder="Pilih model HP" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {(PHONE_MODELS[form.brand] || []).map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Merek HP">
              <Select
                value={form.brand}
                onValueChange={(v) =>
                  setForm({ ...form, brand: v, model: (PHONE_MODELS[v] || [""])[0] })
                }
              >
                <SelectTrigger data-testid="product-form-brand" className="rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Bahan">
              <Select value={form.material} onValueChange={(v) => setForm({ ...form, material: v })}>
                <SelectTrigger data-testid="product-form-material" className="rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIALS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Harga (IDR)">
              <Input
                data-testid="product-form-price"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
                className="rounded-none"
              />
            </FormField>
            <FormField label="Stok">
              <Input
                data-testid="product-form-stock"
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
                className="rounded-none"
              />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="URL Gambar Cover Produk (opsional)">
                <Input
                  data-testid="product-form-image"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://..."
                  className="rounded-none"
                />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Deskripsi">
                <Textarea
                  data-testid="product-form-description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="rounded-none"
                />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Template Desain SATCI (URL gambar, satu per baris)">
                <Textarea
                  data-testid="product-form-templates"
                  value={form.template_designs_text}
                  onChange={(e) => setForm({ ...form, template_designs_text: e.target.value })}
                  placeholder={"https://images.unsplash.com/photo-1...\nhttps://images.unsplash.com/photo-2..."}
                  rows={4}
                  className="rounded-none font-mono text-xs"
                />
              </FormField>
              <p className="text-[10px] text-[#475569] mt-1">
                Customer dapat memilih salah satu template ini sebagai desain casing mereka. Kosongkan jika hanya menerima desain dari customer.
              </p>
            </div>
            <DialogFooter className="sm:col-span-2 mt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-none">
                Batal
              </Button>
              <Button type="submit" data-testid="product-form-save" className="satci-btn-primary rounded-none">
                {editing ? "Simpan Perubahan" : "Tambah Produk"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

const FormField = ({ label, children, required }) => (
  <div>
    <Label className="text-xs uppercase font-bold tracking-wider text-[#475569]">
      {label} {required && "*"}
    </Label>
    <div className="mt-1.5">{children}</div>
  </div>
);
