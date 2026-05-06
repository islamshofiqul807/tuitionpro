"use client";
import { useState, useEffect } from "react";
import { Save, Loader2, Building2, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";
import { FREE_PLAN_STUDENT_LIMIT } from "@/lib/constants";

export default function SettingsPage() {
  const [center, setCenter] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", name_bn: "", owner_name: "", phone: "", address: "", district: "", email: "" });
  const supabase = createClient();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data: c } = await supabase.from("centers").select("*").eq("user_id", user!.id).single();
    setCenter(c);
    if (c) setForm({ name: c.name ?? "", name_bn: c.name_bn ?? "", owner_name: c.owner_name ?? "", phone: c.phone ?? "", address: c.address ?? "", district: c.district ?? "", email: c.email ?? "" });
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (center) {
      await supabase.from("centers").update(form).eq("id", center.id);
    } else {
      await supabase.from("centers").insert({ ...form, user_id: user!.id, plan: "free" });
    }
    toast({ title: "Settings saved! / সংরক্ষিত হয়েছে!" });
    setSaving(false);
    fetchData();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings / সেটিংস</h1>
        <p className="text-sm text-muted-foreground">Manage your center profile</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4" />Center Information / সেন্টারের তথ্য</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Center Name *</Label><Input placeholder="ABC Coaching Center" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="space-y-2"><Label>Name (Bengali)</Label><Input placeholder="এবিসি কোচিং সেন্টার" value={form.name_bn} onChange={e => setForm({...form, name_bn: e.target.value})} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Owner Name / মালিকের নাম</Label><Input value={form.owner_name} onChange={e => setForm({...form, owner_name: e.target.value})} /></div>
            <div className="space-y-2"><Label>Phone / ফোন</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>District / জেলা</Label><Input placeholder="Dhaka" value={form.district} onChange={e => setForm({...form, district: e.target.value})} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
          </div>
          <div className="space-y-2"><Label>Full Address / পূর্ণ ঠিকানা</Label><Input placeholder="House, Road, Area" value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
          <Button onClick={handleSave} disabled={saving} className="gap-2">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save Settings</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Subscription / সাবস্ক্রিপশন</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted">
            <div>
              <p className="font-semibold">{center?.plan === "pro" ? "Pro Plan" : "Free Plan"}</p>
              <p className="text-sm text-muted-foreground">{center?.plan === "pro" ? "Unlimited students & all features" : `Up to ${FREE_PLAN_STUDENT_LIMIT} students`}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${center?.plan === "pro" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {center?.plan === "pro" ? "PRO ✨" : "FREE"}
            </span>
          </div>
          {center?.plan !== "pro" && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <p className="font-semibold text-primary mb-1">Upgrade to Pro — মাত্র ৳999/মাস</p>
              <ul className="text-sm text-muted-foreground space-y-1 mb-3">
                <li>✅ Unlimited students</li>
                <li>✅ SMS notifications to parents</li>
                <li>✅ Advanced reports & analytics</li>
                <li>✅ Priority support</li>
              </ul>
              <Button className="w-full">Upgrade Now — এখনই আপগ্রেড করুন</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
