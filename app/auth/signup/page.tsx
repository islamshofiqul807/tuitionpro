"use client";
import { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/use-toast";

export default function SignupPage() {
  const [form, setForm] = useState({ centerName: "", ownerName: "", email: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    // Build the redirect URL for email confirmation
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          center_name: form.centerName,
          owner_name: form.ownerName,
          phone: form.phone,
        },
        emailRedirectTo: `${siteUrl}/auth/callback`,
      },
    });

    if (error) {
      toast({ variant: "destructive", title: "Registration Failed", description: error.message });
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) return (
    <div className="text-center space-y-4">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
      </div>
      <h1 className="text-2xl font-bold">Registration Successful!</h1>
      <p className="text-muted-foreground text-sm">
        নিবন্ধন সফল! Check your email and click the confirmation link to activate your account.
      </p>
      <p className="text-xs text-muted-foreground">
        Didn&apos;t receive the email? Check your spam folder.
      </p>
      <Link href="/auth/login"><Button className="w-full">Go to Login</Button></Link>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Register Your Center</h1>
        <p className="text-sm text-muted-foreground mt-1">আপনার টিউশন সেন্টার নিবন্ধন করুন</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Center Name / সেন্টারের নাম</Label>
          <Input placeholder="ABC Coaching Center" value={form.centerName} onChange={e => setForm({...form, centerName: e.target.value})} required disabled={loading} />
        </div>
        <div className="space-y-2">
          <Label>Owner Name / মালিকের নাম</Label>
          <Input placeholder="Mohammad Rahman" value={form.ownerName} onChange={e => setForm({...form, ownerName: e.target.value})} required disabled={loading} />
        </div>
        <div className="space-y-2">
          <Label>Phone / ফোন</Label>
          <Input placeholder="01XXXXXXXXX" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required disabled={loading} />
        </div>
        <div className="space-y-2">
          <Label>Email / ইমেইল</Label>
          <Input type="email" placeholder="center@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required disabled={loading} />
        </div>
        <div className="space-y-2">
          <Label>Password / পাসওয়ার্ড</Label>
          <Input type="password" placeholder="Min 8 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={8} disabled={loading} />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Account / নিবন্ধন করুন
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already registered? <Link href="/auth/login" className="text-primary font-medium hover:underline">Sign In</Link>
      </p>
    </div>
  );
}
