import React, { useEffect, useState } from "react";
import { AdminLayout } from "./AdminLayout";
import { adminApi, formatIDR } from "../../lib/api";
import { useAdmin } from "../../context/AdminContext";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../../components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../../components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "../../components/ui/dialog";
import { Eye } from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { v: "pending", l: "Pending", color: "bg-yellow-100 text-yellow-800" },
  { v: "paid", l: "Dibayar", color: "bg-blue-100 text-blue-800" },
  { v: "processing", l: "Diproses", color: "bg-purple-100 text-purple-800" },
  { v: "shipped", l: "Dikirim", color: "bg-indigo-100 text-indigo-800" },
  { v: "completed", l: "Selesai", color: "bg-green-100 text-green-800" },
  { v: "cancelled", l: "Dibatalkan", color: "bg-red-100 text-red-800" },
];

export default function AdminOrders() {
  const { token } = useAdmin();
  const apiAuth = adminApi(token);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [stats, setStats] = useState(null);

  const fetchData = () => {
    setLoading(true);
    apiAuth.get("/admin/orders").then((r) => setOrders(r.data)).finally(() => setLoading(false));
    apiAuth.get("/admin/stats").then((r) => setStats(r.data));
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await apiAuth.put(`/admin/orders/${id}/status`, { status });
      toast.success("Status diperbarui");
      fetchData();
    } catch {
      toast.error("Gagal memperbarui status");
    }
  };

  const statusBadge = (s) => {
    const opt = STATUS_OPTIONS.find((o) => o.v === s);
    return opt ? <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${opt.color}`}>{opt.l}</span> : s;
  };

  return (
    <AdminLayout title="Manajemen Pesanan">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Pesanan" value={stats.total_orders} />
          <StatCard label="Pending" value={stats.pending_orders} />
          <StatCard label="Selesai" value={stats.completed_orders} />
          <StatCard label="Revenue" value={formatIDR(stats.total_revenue)} />
        </div>
      )}

      <div className="bg-white border border-[#E2E8F0]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. Pesanan</TableHead>
              <TableHead>Pembeli</TableHead>
              <TableHead>Item</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody data-testid="admin-orders-table">
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Memuat...</TableCell></TableRow>
            ) : orders.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-[#475569]">Belum ada pesanan.</TableCell></TableRow>
            ) : (
              orders.map((o) => (
                <TableRow key={o.id} data-testid={`admin-order-row-${o.id}`}>
                  <TableCell className="font-bold text-[#000080]">{o.order_number}</TableCell>
                  <TableCell>
                    <div className="font-semibold">{o.customer.name}</div>
                    <div className="text-xs text-[#475569]">{o.customer.phone}</div>
                  </TableCell>
                  <TableCell className="text-xs text-[#475569]">{o.items.length} item</TableCell>
                  <TableCell className="text-right font-bold">{formatIDR(o.total)}</TableCell>
                  <TableCell>
                    <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                      <SelectTrigger data-testid={`order-status-${o.id}`} className="w-36 rounded-none">
                        <SelectValue>{statusBadge(o.status)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => <SelectItem key={s.v} value={s.v}>{s.l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <button
                      data-testid={`view-order-${o.id}`}
                      onClick={() => setViewing(o)}
                      className="p-2 hover:bg-[#F8FAFC]"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">{viewing.order_number}</DialogTitle>
              </DialogHeader>
              <div className="space-y-5 text-sm">
                <Section title="Pembeli">
                  <p><strong>{viewing.customer.name}</strong></p>
                  <p>{viewing.customer.email} · {viewing.customer.phone}</p>
                  <p className="text-[#475569]">{viewing.customer.address}, {viewing.customer.city} {viewing.customer.postal_code}</p>
                  {viewing.customer.notes && <p className="text-xs text-[#475569] mt-2">Catatan: {viewing.customer.notes}</p>}
                </Section>
                <Section title="Pembayaran">
                  <p className="capitalize">{viewing.payment_method.replace("_", " ")}</p>
                </Section>
                <Section title="Items">
                  {viewing.items.map((i, idx) => (
                    <div key={idx} className="flex gap-3 py-3 border-b border-[#E2E8F0] last:border-0">
                      <div className="w-14 h-18 bg-[#F8FAFC] flex-shrink-0 overflow-hidden border border-[#E2E8F0] relative">
                        {i.design_image && <img src={i.design_image} alt="" className="absolute inset-0 w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold">{i.product_name}</div>
                        <div className="text-xs text-[#475569]">{i.brand} · {i.material} · {i.model}</div>
                        <div className="text-xs mt-1">{i.quantity} × {formatIDR(i.price)}</div>
                      </div>
                    </div>
                  ))}
                </Section>
                <Section title="Total">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatIDR(viewing.subtotal)}</span></div>
                  <div className="flex justify-between"><span>Ongkir</span><span>{formatIDR(viewing.shipping)}</span></div>
                  <div className="flex justify-between font-bold text-[#000080] text-lg pt-2 border-t border-[#E2E8F0] mt-2"><span>Total</span><span>{formatIDR(viewing.total)}</span></div>
                </Section>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

const StatCard = ({ label, value }) => (
  <div className="bg-white border border-[#E2E8F0] p-5">
    <div className="text-[10px] uppercase tracking-wider text-[#475569]">{label}</div>
    <div className="font-display font-black text-2xl text-[#000080] mt-1">{value}</div>
  </div>
);

const Section = ({ title, children }) => (
  <div>
    <div className="text-xs uppercase font-bold tracking-wider text-[#475569] mb-2">{title}</div>
    <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">{children}</div>
  </div>
);
