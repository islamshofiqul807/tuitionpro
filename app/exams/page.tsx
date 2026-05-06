"use client";
import { useState, useEffect } from "react";
import { Plus, FileText, Loader2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";
import { formatDate, getGrade, getGradeColor } from "@/utils";
import { EXAM_TYPES, SUBJECTS, CLASS_LEVELS } from "@/lib/constants";

export default function ExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [center, setCenter] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showExamDialog, setShowExamDialog] = useState(false);
  const [showResultDialog, setShowResultDialog] = useState(false);
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [results, setResults] = useState<Record<string, { marks: string; total: string }>>({});
  const [dialogStudents, setDialogStudents] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [examForm, setExamForm] = useState({ title: "", title_bn: "", exam_type: "", subject: "", class_level: "", date: new Date().toISOString().split("T")[0], total_marks: "100" });
  const supabase = createClient();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: c } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();
    setCenter(c);
    if (c) {
      const { data: e } = await supabase.from("exams").select("*, results(*)").eq("center_id", c.id).order("date", { ascending: false });
      setExams(e ?? []);
      const { data: s } = await supabase.from("students").select("*").eq("center_id", c.id).eq("status", "active").order("name");
      setStudents(s ?? []);
    }
    setLoading(false);
  };

  const handleCreateExam = async () => {
    if (!examForm.title || !examForm.exam_type) { toast({ variant: "destructive", title: "Title and type are required" }); return; }
    setSaving(true);
    await supabase.from("exams").insert({ ...examForm, center_id: center.id, total_marks: parseInt(examForm.total_marks) || 100 });
    toast({ title: "Exam created! / পরীক্ষা তৈরি হয়েছে!" });
    setSaving(false);
    setShowExamDialog(false);
    fetchData();
  };

  const openResults = async (exam: any) => {
    setSelectedExam(exam);
    const { data: existingResults } = await supabase.from("results").select("*").eq("exam_id", exam.id);
    const map: Record<string, { marks: string; total: string }> = {};
    (existingResults ?? []).forEach((r: any) => { map[r.student_id] = { marks: r.marks_obtained?.toString(), total: r.total_marks?.toString() }; });
    setResults(map);
    const filteredStudents = exam.class_level
      ? students.filter(s => s.class_level === exam.class_level)
      : students;
    setDialogStudents(filteredStudents);
    setShowResultDialog(true);
  };

  const handleSaveResults = async () => {
    setSaving(true);
    const records = Object.entries(results).filter(([_, v]) => v.marks !== "").map(([studentId, v]) => ({
      student_id: studentId, exam_id: selectedExam.id, center_id: center.id,
      marks_obtained: parseFloat(v.marks) || 0, total_marks: parseFloat(v.total) || selectedExam.total_marks,
    }));
    await supabase.from("results").delete().eq("exam_id", selectedExam.id);
    if (records.length > 0) await supabase.from("results").insert(records);
    toast({ title: `Results saved for ${records.length} students!` });
    setSaving(false);
    setShowResultDialog(false);
    fetchData();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exams & Results / পরীক্ষা ও ফলাফল</h1>
          <p className="text-sm text-muted-foreground">{exams.length} exams total</p>
        </div>
        <Button onClick={() => setShowExamDialog(true)} className="gap-2"><Plus className="h-4 w-4" />New Exam</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : exams.length === 0 ? (
        <Card><CardContent className="py-12 text-center"><FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" /><p className="text-muted-foreground mb-4">No exams yet. Create your first exam!</p><Button onClick={() => setShowExamDialog(true)} className="gap-2"><Plus className="h-4 w-4" />Create Exam</Button></CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((e) => {
            const resultCount = (e.results as any[])?.length ?? 0;
            const avgMarks = resultCount > 0 ? (e.results as any[]).reduce((s: number, r: any) => s + (r.marks_obtained ?? 0), 0) / resultCount : 0;
            const avgPercent = e.total_marks > 0 ? (avgMarks / e.total_marks) * 100 : 0;
            return (
              <Card key={e.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-sm">{e.title}</p>
                      {e.title_bn && <p className="text-xs text-muted-foreground">{e.title_bn}</p>}
                    </div>
                    <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                      {EXAM_TYPES.find(t => t.value === e.exam_type)?.label}
                    </span>
                  </div>
                  <div className="space-y-1 text-xs text-muted-foreground mb-3">
                    <p>📅 {formatDate(e.date)} · Total: {e.total_marks} marks</p>
                    {e.subject && <p>📚 {SUBJECTS.find(s => s.value === e.subject)?.label}</p>}
                    {e.class_level && <p>🎓 {CLASS_LEVELS.find(c => c.value === e.class_level)?.label}</p>}
                    {resultCount > 0 && (
                      <p className={`font-semibold ${getGradeColor(getGrade(avgPercent))}`}>
                        Avg: {avgMarks.toFixed(1)}/{e.total_marks} ({avgPercent.toFixed(0)}%) — Grade: {getGrade(avgPercent)}
                      </p>
                    )}
                  </div>
                  <Button variant="outline" size="sm" className="w-full h-7 text-xs gap-1" onClick={() => openResults(e)}>
                    <Trophy className="h-3.5 w-3.5" />{resultCount > 0 ? `View/Edit Results (${resultCount})` : "Enter Results"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Exam Dialog */}
      <Dialog open={showExamDialog} onOpenChange={setShowExamDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Create Exam / পরীক্ষা তৈরি</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Exam Title *</Label><Input placeholder="Monthly Math Test" value={examForm.title} onChange={e => setExamForm({...examForm, title: e.target.value})} /></div>
            <div className="space-y-2"><Label>Title (Bengali)</Label><Input placeholder="মাসিক গণিত পরীক্ষা" value={examForm.title_bn} onChange={e => setExamForm({...examForm, title_bn: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Exam Type *</Label>
                <Select value={examForm.exam_type} onValueChange={v => setExamForm({...examForm, exam_type: v})}>
                  <SelectTrigger><SelectValue placeholder="Type..." /></SelectTrigger>
                  <SelectContent>{EXAM_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={examForm.subject} onValueChange={v => setExamForm({...examForm, subject: v})}>
                  <SelectTrigger><SelectValue placeholder="Subject..." /></SelectTrigger>
                  <SelectContent>{SUBJECTS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={examForm.class_level} onValueChange={v => setExamForm({...examForm, class_level: v})}>
                  <SelectTrigger><SelectValue placeholder="Class..." /></SelectTrigger>
                  <SelectContent>{CLASS_LEVELS.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Total Marks</Label><Input type="number" value={examForm.total_marks} onChange={e => setExamForm({...examForm, total_marks: e.target.value})} /></div>
            </div>
            <div className="space-y-2"><Label>Date</Label><Input type="date" value={examForm.date} onChange={e => setExamForm({...examForm, date: e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExamDialog(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleCreateExam} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Results Dialog */}
      <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Enter Results — {selectedExam?.title}</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {dialogStudents.map(s => {
              const r = results[s.id] ?? { marks: "", total: selectedExam?.total_marks?.toString() ?? "100" };
              const percent = r.marks && r.total ? (parseFloat(r.marks) / parseFloat(r.total)) * 100 : 0;
              const grade = r.marks ? getGrade(percent) : "";
              return (
                <div key={s.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">{s.name?.charAt(0)}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{s.name}</p><p className="text-xs text-muted-foreground">{s.class_level}</p></div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Input type="number" placeholder="Marks" className="w-20 h-8 text-sm" value={r.marks} onChange={e => setResults(prev => ({...prev, [s.id]: { ...r, marks: e.target.value }}))} max={selectedExam?.total_marks} />
                    <span className="text-xs text-muted-foreground">/ {selectedExam?.total_marks}</span>
                    {grade && <span className={`text-sm font-bold w-8 ${getGradeColor(grade)}`}>{grade}</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResultDialog(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSaveResults} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save Results</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
