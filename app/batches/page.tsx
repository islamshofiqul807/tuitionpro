"use client";
import { useState, useEffect } from "react";
import { Plus, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CLASS_LEVELS } from "@/lib/constants";

export default function BatchesPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [center, setCenter] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", class_level: "", schedule: "", teacher: "", room: "" });
  const supabase = createClient();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: c } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();
    setCenter(c);
    if (c) {
      const { data } = await supabase.from("batches").select("*, students(id)").eq("center_id", c.id).order("created_at");
      setBatches(data ?? []);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.name) { toast({ variant: "destructive", title: "Batch name is required" }); return; }
    setSaving(true);
    await supabase.from("batches").insert({ ...form, center_id: center.id });
    toast({ title: "Batch created! / ব্যাচ তৈরি হয়েছে!" });
    setSaving(false);
    setShowDialog(false);
    setForm({ name: "", class_level: "", schedule: "", teacher: "", room: "" });
    fetchData();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Batches / ব্যাচ</h1>
          <p className="text-sm text-muted-foreground">{batches.length} batches</p>
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-2"><Plus className="h-4 w-4" />New Batch</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : batches.length === 0 ? (
        <Card><CardContent className="py-12 text-center"><Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" /><p className="text-muted-foreground mb-4">No batches yet. Create your first batch!</p><Button onClick={() => setShowDialog(true)} className="gap-2"><Plus className="h-4 w-4" />Create Batch</Button></CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((b) => (
            <Card key={b.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-lg">{b.name}</p>
                    <p className="text-xs text-muted-foreground">{CLASS_LEVELS.find(c => c.value === b.class_level)?.label}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Students</span>
                    <span className="font-semibold">{(b.students as any[])?.length ?? 0}</span>
                  </div>
                  {b.schedule && <div className="flex justify-between"><span className="text-muted-foreground">Schedule</span><span className="text-xs">{b.schedule}</span></div>}
                  {b.teacher && <div className="flex justify-between"><span className="text-muted-foreground">Teacher</span><span className="text-xs">{b.teacher}</span></div>}
                  {b.room && <div className="flex justify-between"><span className="text-muted-foreground">Room</span><span className="text-xs">{b.room}</span></div>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Create Batch / ব্যাচ তৈরি করুন</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Batch Name *</Label><Input placeholder="e.g. Morning Batch, Batch A" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="space-y-2">
              <Label>Class Level</Label>
              <Select value={form.class_level} onValueChange={v => setForm({...form, class_level: v})}>
                <SelectTrigger><SelectValue placeholder="Select class..." /></SelectTrigger>
                <SelectContent>{CLASS_LEVELS.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Schedule / সময়সূচি</Label><Input placeholder="Sat, Mon, Wed — 4:00 PM to 6:00 PM" value={form.schedule} onChange={e => setForm({...form, schedule: e.target.value})} /></div>
            <div className="space-y-2"><Label>Teacher / শিক্ষক</Label><Input placeholder="Teacher name" value={form.teacher} onChange={e => setForm({...form, teacher: e.target.value})} /></div>
            <div className="space-y-2"><Label>Room / কক্ষ</Label><Input placeholder="Room 101" value={form.room} onChange={e => setForm({...form, room: e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
