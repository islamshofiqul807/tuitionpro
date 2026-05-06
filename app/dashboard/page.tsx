import { createClient } from "@/lib/supabase/server";
import { Users, ClipboardCheck, DollarSign, AlertCircle, TrendingUp, UserCheck, UserX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Dashboard" };

async function getStats(centerId: string) {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [students, todayAttendance, monthlyFees, unpaidFees] = await Promise.all([
    supabase.from("students").select("id, status", { count: "exact" }).eq("center_id", centerId).eq("status", "active"),
    supabase.from("attendance").select("status").eq("center_id", centerId).eq("date", today),
    supabase.from("fees").select("amount").eq("center_id", centerId).eq("month", currentMonth).eq("year", currentYear).eq("status", "paid"),
    supabase.from("fees").select("amount").eq("center_id", centerId).eq("month", currentMonth).eq("year", currentYear).eq("status", "unpaid"),
  ]);

  const totalStudents = students.count ?? 0;
  const presentToday = todayAttendance.data?.filter(a => a.status === "present").length ?? 0;
  const absentToday = todayAttendance.data?.filter(a => a.status === "absent").length ?? 0;
  const collectedFees = monthlyFees.data?.reduce((s, f) => s + (f.amount ?? 0), 0) ?? 0;
  const pendingFees = unpaidFees.data?.reduce((s, f) => s + (f.amount ?? 0), 0) ?? 0;

  return { totalStudents, presentToday, absentToday, collectedFees, pendingFees };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: center } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();

  const stats = center ? await getStats(center.id) : { totalStudents: 0, presentToday: 0, absentToday: 0, collectedFees: 0, pendingFees: 0 };

  const { data: recentStudents } = await supabase.from("students").select("*").eq("center_id", center?.id ?? "").order("created_at", { ascending: false }).limit(5);
  const { data: unpaidFeesList } = await supabase.from("fees").select("*, students(name)").eq("center_id", center?.id ?? "").eq("status", "unpaid").order("created_at", { ascending: false }).limit(5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "শুভ সকাল" : hour < 17 ? "শুভ অপরাহ্ন" : "শুভ সন্ধ্যা";

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">{greeting}! 👋</h1>
        <p className="text-muted-foreground text-sm mt-1">{center?.name ?? "Your Center"} — Today is {formatDate(new Date())}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Total Students", title_bn: "মোট শিক্ষার্থী", value: stats.totalStudents, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { title: "Present Today", title_bn: "আজ উপস্থিত", value: stats.presentToday, icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
          { title: "Collected This Month", title_bn: "এই মাসে সংগ্রহ", value: formatCurrency(stats.collectedFees), icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
          { title: "Pending Fees", title_bn: "বকেয়া ফি", value: formatCurrency(stats.pendingFees), icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
        ].map((s) => (
          <Card key={s.title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground/70">{s.title_bn}</p>
                  <p className={`mt-2 text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
                <div className={`rounded-lg p-2.5 ${s.bg}`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Students */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm">Recent Students / সাম্প্রতিক শিক্ষার্থী</CardTitle>
            <Link href="/students"><Button variant="ghost" size="sm" className="text-xs h-7">View All</Button></Link>
          </CardHeader>
          <CardContent>
            {!recentStudents?.length ? (
              <p className="text-sm text-muted-foreground text-center py-4">No students yet. Add your first student!</p>
            ) : (
              <div className="space-y-3">
                {recentStudents.map((s: any) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {s.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.class_level} · {s.phone}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${s.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Unpaid Fees */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm">Unpaid Fees / বকেয়া ফি</CardTitle>
            <Link href="/fees"><Button variant="ghost" size="sm" className="text-xs h-7">View All</Button></Link>
          </CardHeader>
          <CardContent>
            {!unpaidFeesList?.length ? (
              <p className="text-sm text-muted-foreground text-center py-4">No pending fees! All collected. ✅</p>
            ) : (
              <div className="space-y-3">
                {unpaidFeesList.map((f: any) => (
                  <div key={f.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{(f.students as any)?.name ?? "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">Month {f.month}/{f.year}</p>
                    </div>
                    <span className="text-sm font-bold text-red-600">{formatCurrency(f.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Quick Actions / দ্রুত কাজ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Add Student", label_bn: "শিক্ষার্থী যোগ", href: "/students?action=add", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
              { label: "Take Attendance", label_bn: "উপস্থিতি নিন", href: "/attendance", color: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
              { label: "Collect Fee", label_bn: "ফি সংগ্রহ", href: "/fees?action=add", color: "bg-amber-50 text-amber-700 hover:bg-amber-100" },
              { label: "Add Exam", label_bn: "পরীক্ষা যোগ", href: "/exams?action=add", color: "bg-purple-50 text-purple-700 hover:bg-purple-100" },
            ].map((a) => (
              <Link key={a.href} href={a.href}>
                <div className={`rounded-lg p-4 text-center cursor-pointer transition-colors ${a.color}`}>
                  <p className="text-sm font-semibold">{a.label}</p>
                  <p className="text-xs mt-0.5 opacity-80">{a.label_bn}</p>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
