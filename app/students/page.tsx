"use client";
import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, Phone, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CLASS_LEVELS, STUDENT_STATUS } from "@/lib/constants";
import { getInitials, formatDate } from "@/utils";

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [center, setCenter] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [editStudent, setEditStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", name_bn: "", phone: "", parent_phone: "", class_level: "", batch: "", monthly_fee: "", address: "", status: "active" });

  const supabase = createClient();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: c } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();
    setCenter(c);
    if (c) {
      const { data } = await supabase.from("students").select("*").eq("center_id", c.id).order("created_at", { ascending: false });
      setStudents(data ?? []);
    }
    setLoading(false);
  };

  const resetForm = () => setForm({ name: "", name_bn: "", phone: "", parent_phone: "", class_level: "", batch: "", monthly_fee: "", address: "", status: "active" });

  const openAdd = () => { resetForm(); setEditStudent(null); setShowDialog(true); };
  const openEdit = (s: any) => { setForm({ name: s.name, name_bn: s.name_bn ?? "", phone: s.phone ?? "", parent_phone: s.parent_phone ?? "", class_level: s.class_level ?? "", batch: s.batch ?? "", monthly_fee: s.monthly_fee?.toString() ?? "", address: s.address ?? "", status: s.status }); setEditStudent(s); setShowDialog(true); };

  const handleSave = async () => {
    if (!form.name || !form.class_level) { toast({ variant: "destructive", title: "Name and class are required" }); return; }
    setSaving(true);
    const payload = { ...form, monthly_fee: parseFloat(form.monthly_fee) || 0, center_id: center.id };
    if (editStudent) {
      await supabase.from("students").update(payload).eq("id", editStudent.id);
      toast({ title: "Student updated! / আপডেট হয়েছে!" });
    } else {
      await supabase.from("students").insert(payload);
      toast({ title: "Student added! / শিক্ষার্থী যোগ হয়েছে!" });
    }
    setSaving(false);
    setShowDialog(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this student? / এই শিক্ষার্থী মুছবেন?")) return;
    await supabase.from("students").delete().eq("id", id);
    toast({ title: "Deleted / মুছে ফেলা হয়েছে" });
    fetchData();
  };

  const filtered = students.filter(s => s.name?.toLowerCase().includes(search.toLowerCase()) || s.phone?.includes(search));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Students / শিক্ষার্থী</h1>
          <p className="text-sm text-muted-foreground">{students.length} total students</p>
        </div>
        <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" />Add Student</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by name or phone..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center"><p className="text-muted-foreground">No students found. Add your first student!</p><Button onClick={openAdd} className="mt-4 gap-2"><Plus className="h-4 w-4" />Add Student</Button></CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">{getInitials(s.name)}</div>
                    <div>
                      <p className="font-semibold text-sm">{s.name}</p>
                      {s.name_bn && <p className="text-xs text-muted-foreground">{s.name_bn}</p>}
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STUDENT_STATUS.find(st => st.value === s.status)?.color ?? "bg-gray-100 text-gray-600"}`}>{s.status}</span>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground mb-3">
                  <div className="flex items-center gap-1.5"><BookOpen className="h-3 w-3" />{CLASS_LEVELS.find(c => c.value === s.class_level)?.label ?? s.class_level}{s.batch && ` · Batch: ${s.batch}`}</div>
                  {s.phone && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{s.phone}</div>}
                  {s.parent_phone && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3" />Parent: {s.parent_phone}</div>}
                  {s.monthly_fee > 0 && <div className="font-semibold text-primary text-sm">৳{s.monthly_fee}/month</div>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 h-7 text-xs gap-1" onClick={() => openEdit(s)}><Edit className="h-3 w-3" />Edit</Button>
                  <Button variant="outline" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => handleDelete(s.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editStudent ? "Edit Student / সম্পাদনা" : "Add New Student / নতুন শিক্ষার্থী"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input placeholder="Mohammad Rahim" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Name (Bengali)</Label>
                <Input placeholder="মোহাম্মদ রহিম" value={form.name_bn} onChange={e => setForm({...form, name_bn: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Class Level *</Label>
              <Select value={form.class_level} onValueChange={v => setForm({...form, class_level: v})}>
                <SelectTrigger><SelectValue placeholder="Select class..." /></SelectTrigger>
                <SelectContent>{CLASS_LEVELS.map(c => <SelectItem key={c.value} value={c.value}>{c.label} — {c.label_bn}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Student Phone</Label>
                <Input placeholder="01XXXXXXXXX" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Parent Phone</Label>
                <Input placeholder="01XXXXXXXXX" value={form.parent_phone} onChange={e => setForm({...form, parent_phone: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Batch / ব্যাচ</Label>
                <Input placeholder="e.g. Morning, Batch A" value={form.batch} onChange={e => setForm({...form, batch: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Monthly Fee (৳)</Label>
                <Input type="number" placeholder="1000" value={form.monthly_fee} onChange={e => setForm({...form, monthly_fee: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address / ঠিকানা</Label>
              <Input placeholder="Village, Upazila, District" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STUDENT_STATUS.map(s => <SelectItem key={s.value} value={s.value}>{s.label} — {s.label_bn}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editStudent ? "Update" : "Add Student"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
