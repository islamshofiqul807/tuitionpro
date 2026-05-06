"use client";
import { useState, useEffect } from "react";
import { Check, X, Clock, Calendar, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";
import { formatDate, getInitials } from "@/utils";
import { ATTENDANCE_STATUS } from "@/lib/constants";
import { cn } from "@/utils";

export default function AttendancePage() {
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [center, setCenter] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [batches, setBatches] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  useEffect(() => { fetchData(); }, [selectedDate, selectedBatch]);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: c } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();
    setCenter(c);
    if (!c) { setLoading(false); return; }

    let query = supabase.from("students").select("*").eq("center_id", c.id).eq("status", "active").order("name");
    if (selectedBatch !== "all") query = query.eq("batch", selectedBatch);
    const { data: s } = await query;
    setStudents(s ?? []);

    const uniqueBatches = [...new Set((s ?? []).map((st: any) => st.batch).filter(Boolean))];
    setBatches(uniqueBatches);

    const { data: existing } = await supabase.from("attendance").select("*").eq("center_id", c.id).eq("date", selectedDate);
    const map: Record<string, string> = {};
    (existing ?? []).forEach((a: any) => { map[a.student_id] = a.status; });
    setAttendance(map);
    setLoading(false);
  };

  const setStatus = (studentId: string, status: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status: string) => {
    const newMap: Record<string, string> = {};
    students.forEach(s => { newMap[s.id] = status; });
    setAttendance(newMap);
  };

  const handleSave = async () => {
    setSaving(true);
    const records = students.map(s => ({
      student_id: s.id,
      center_id: center.id,
      date: selectedDate,
      status: attendance[s.id] ?? "absent",
    }));

    // When a batch is selected, only delete attendance for those students to avoid overwriting other batches
    if (selectedBatch !== "all") {
      const batchStudentIds = students.map(s => s.id);
      await supabase.from("attendance").delete().eq("center_id", center.id).eq("date", selectedDate).in("student_id", batchStudentIds);
    } else {
      await supabase.from("attendance").delete().eq("center_id", center.id).eq("date", selectedDate);
    }
    await supabase.from("attendance").insert(records);
    toast({ title: "Attendance saved! / উপস্থিতি সংরক্ষিত হয়েছে!" });
    setSaving(false);
  };

  const present = students.filter(s => attendance[s.id] === "present").length;
  const absent = students.filter(s => attendance[s.id] === "absent").length;
  const late = students.filter(s => attendance[s.id] === "late").length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Attendance / উপস্থিতি</h1>
          <p className="text-sm text-muted-foreground">{formatDate(selectedDate)} · {students.length} students</p>
        </div>
        <Button onClick={handleSave} disabled={saving || students.length === 0} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save / সংরক্ষণ
        </Button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3">
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <Select value={selectedBatch} onValueChange={setSelectedBatch}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Batches" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Batches</SelectItem>
            {batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => markAll("present")} className="gap-1 text-emerald-600 border-emerald-200 hover:bg-emerald-50"><Check className="h-3.5 w-3.5" />All Present</Button>
        <Button variant="outline" size="sm" onClick={() => markAll("absent")} className="gap-1 text-red-600 border-red-200 hover:bg-red-50"><X className="h-3.5 w-3.5" />All Absent</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Present", label_bn: "উপস্থিত", value: present, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
          { label: "Absent", label_bn: "অনুপস্থিত", value: absent, color: "bg-red-50 text-red-700 border-red-200" },
          { label: "Late", label_bn: "দেরিতে", value: late, color: "bg-amber-50 text-amber-700 border-amber-200" },
        ].map(s => (
          <div key={s.label} className={`rounded-lg border p-3 text-center ${s.color}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium">{s.label} / {s.label_bn}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : students.length === 0 ? (
        <Card><CardContent className="py-12 text-center"><p className="text-muted-foreground">No active students found.</p></CardContent></Card>
      ) : (
        <div className="space-y-2">
          {students.map((s) => {
            const status = attendance[s.id] ?? "";
            return (
              <div key={s.id} className={cn("flex items-center gap-3 rounded-lg border p-3 transition-colors",
                status === "present" && "border-emerald-200 bg-emerald-50",
                status === "absent" && "border-red-200 bg-red-50",
                status === "late" && "border-amber-200 bg-amber-50",
                !status && "border-border bg-card"
              )}>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs flex-shrink-0">
                  {getInitials(s.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.class_level}{s.batch && ` · ${s.batch}`}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  {[
                    { value: "present", icon: Check, color: "hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-300", activeColor: "bg-emerald-500 text-white border-emerald-500" },
                    { value: "absent", icon: X, color: "hover:bg-red-100 hover:text-red-700 hover:border-red-300", activeColor: "bg-red-500 text-white border-red-500" },
                    { value: "late", icon: Clock, color: "hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300", activeColor: "bg-amber-500 text-white border-amber-500" },
                  ].map(btn => (
                    <button key={btn.value} onClick={() => setStatus(s.id, btn.value)}
                      className={cn("h-8 w-8 rounded-md border flex items-center justify-center transition-colors", status === btn.value ? btn.activeColor : `border-border ${btn.color}`)}>
                      <btn.icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
