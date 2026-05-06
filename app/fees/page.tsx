"use client";
import { useState, useEffect } from "react";
import { Plus, Search, CheckCircle, AlertCircle, Loader2, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";
import { formatCurrency, formatDate } from "@/utils";
import { MONTHS, FEE_STATUS } from "@/lib/constants";

export default function FeesPage() {
  const [fees, setFees] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [center, setCenter] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear] = useState(new Date().getFullYear());
  const [showDialog, setShowDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ student_id: "", month: new Date().getMonth() + 1, year: new Date().getFullYear(), amount: "", status: "unpaid", paid_date: "", notes: "" });
  const supabase = createClient();

  useEffect(() => { fetchData(); }, [filterMonth, filterStatus, filterYear]);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: c } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();
    setCenter(c);
    if (!c) { setLoading(false); return; }

    const { data: s } = await supabase.from("students").select("id, name, monthly_fee, class_level").eq("center_id", c.id).eq("status", "active").order("name");
    setStudents(s ?? []);

    let query = supabase.from("fees").select("*, students(name, class_level)").eq("center_id", c.id).eq("month", filterMonth).eq("year", filterYear);
    if (filterStatus !== "all") query = query.eq("status", filterStatus);
    const { data: f } = await query.order("created_at", { ascending: false });
    setFees(f ?? []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.student_id) { toast({ variant: "destructive", title: "Please select a student" }); return; }
    setSaving(true);
    await supabase.from("fees").insert({ ...form, center_id: center.id, amount: parseFloat(form.amount) || 0, paid_date: form.status === "paid" ? (form.paid_date || new Date().toISOString().split("T")[0]) : null });
    toast({ title: "Fee record added! / ফি যোগ হয়েছে!" });
    setSaving(false);
    setShowDialog(false);
    fetchData();
  };

  const markPaid = async (feeId: string) => {
    await supabase.from("fees").update({ status: "paid", paid_date: new Date().toISOString().split("T")[0] }).eq("id", feeId);
    toast({ title: "Marked as paid! / পরিশোধ হিসেবে চিহ্নিত!" });
    fetchData();
  };

  const generateMonthlyFees = async () => {
    if (!confirm("Generate fees for all active students this month?")) return;
    setSaving(true);
    const records = students.filter(s => s.monthly_fee > 0).map(s => ({
      student_id: s.id, center_id: center.id, month: filterMonth, year: filterYear,
      amount: s.monthly_fee, status: "unpaid",
    }));
    await supabase.from("fees").upsert(records, { onConflict: "student_id,month,year,center_id" });
    toast({ title: `Generated ${records.length} fee records!` });
    setSaving(false);
    fetchData();
  };

  const filtered = fees.filter(f => (f.students as any)?.name?.toLowerCase().includes(search.toLowerCase()));
  const totalCollected = fees.filter(f => f.status === "paid").reduce((s, f) => s + (f.amount ?? 0), 0);
  const totalPending = fees.filter(f => f.status === "unpaid").reduce((s, f) => s + (f.amount ?? 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Fees / ফি সংগ্রহ</h1>
          <p className="text-sm text-muted-foreground">{MONTHS.find(m => m.value === filterMonth)?.label} {filterYear}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateMonthlyFees} disabled={saving} className="text-xs">Auto Generate</Button>
          <Button onClick={() => setShowDialog(true)} className="gap-2"><Plus className="h-4 w-4" />Add Fee</Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-emerald-600" />
            <div><p className="text-xs text-emerald-700">Collected / সংগ্রহ</p><p className="text-xl font-bold text-emerald-700">{formatCurrency(totalCollected)}</p></div>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div><p className="text-xs text-red-700">Pending / বকেয়া</p><p className="text-xl font-bold text-red-700">{formatCurrency(totalPending)}</p></div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search student..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterMonth.toString()} onValueChange={v => setFilterMonth(parseInt(v))}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>{MONTHS.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {FEE_STATUS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center"><DollarSign className="h-10 w-10 text-muted-foreground mx-auto mb-3" /><p className="text-muted-foreground">No fee records. Click "Auto Generate" to create fees for all students.</p></CardContent></Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((f) => (
            <div key={f.id} className="flex items-center gap-4 rounded-lg border p-4 hover:bg-muted/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{(f.students as any)?.name}</p>
                <p className="text-xs text-muted-foreground">{(f.students as any)?.class_level} · {MONTHS.find(m => m.value === f.month)?.label} {f.year}</p>
                {f.notes && <p className="text-xs text-muted-foreground italic">{f.notes}</p>}
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-sm">{formatCurrency(f.amount)}</p>
                {f.paid_date && <p className="text-xs text-muted-foreground">{formatDate(f.paid_date)}</p>}
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${FEE_STATUS.find(s => s.value === f.status)?.color ?? "bg-gray-100 text-gray-600"}`}>{f.status}</span>
              {f.status === "unpaid" && (
                <Button size="sm" variant="outline" onClick={() => markPaid(f.id)} className="text-xs h-7 text-emerald-600 border-emerald-200 hover:bg-emerald-50 flex-shrink-0">Mark Paid</Button>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Add Fee Record / ফি যোগ করুন</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select value={form.student_id} onValueChange={v => { const s = students.find(st => st.id === v); setForm({...form, student_id: v, amount: s?.monthly_fee?.toString() ?? ""}); }}>
                <SelectTrigger><SelectValue placeholder="Select student..." /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.class_level})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Month</Label>
                <Select value={form.month.toString()} onValueChange={v => setForm({...form, month: parseInt(v)})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{MONTHS.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount (৳)</Label>
                <Input type="number" placeholder="1000" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{FEE_STATUS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Input placeholder="Any notes..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add Fee</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
