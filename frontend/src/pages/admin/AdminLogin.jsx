import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "../../components/Layout";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import { api } from "../../lib/api";
import { useAdmin } from "../../context/AdminContext";
import { Lock } from "lucide-react";
import { toast } from "sonner";

export default function AdminLogin() {
  const { login, isAuthed } = useAdmin();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isAuthed) navigate("/admin/products");
  }, [isAuthed, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await api.post("/admin/login", { password });
      login(r.data.token);
      toast.success("Login berhasil");
      navigate("/admin/products");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout hideFooter>
      <section className="satci-container py-20 max-w-md">
        <div className="border border-[#E2E8F0] p-10">
          <div className="w-12 h-12 bg-[#000080] flex items-center justify-center mb-6">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#000080]">Admin Panel</span>
          <h1 className="font-display font-black text-3xl text-[#0A0F1A] mt-2 tracking-tight">Masuk Admin</h1>
          <p className="text-sm text-[#475569] mt-2">Hanya untuk admin PT Satuan Cipta Indonesia.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <Label htmlFor="password" className="text-xs uppercase font-bold tracking-wider text-[#475569]">Password Admin</Label>
              <Input
                id="password"
                data-testid="admin-password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-2 rounded-none border-[#E2E8F0] focus-visible:ring-[#000080]"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              data-testid="admin-login-btn"
              className="w-full satci-btn-primary rounded-none py-6"
            >
              {loading ? "Memuat..." : "Masuk"}
            </Button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
