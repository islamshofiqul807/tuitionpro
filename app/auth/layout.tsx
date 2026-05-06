import { BookOpen } from "lucide-react";
import { APP_NAME, APP_NAME_BN } from "@/lib/constants";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-green-900 p-10 text-white">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg block leading-tight">{APP_NAME}</span>
            <span className="text-xs text-green-300">{APP_NAME_BN}</span>
          </div>
        </div>

        <div className="space-y-6">
          <blockquote className="space-y-3">
            <p className="text-2xl font-bold leading-relaxed">
              &quot;শিক্ষার্থীদের সাফল্যই আমাদের লক্ষ্য&quot;
            </p>
            <p className="text-green-200 text-lg">
              &quot;Student success is our mission&quot;
            </p>
          </blockquote>
          <p className="text-green-300 text-sm">
            Manage students, attendance, fees, and exams — all in one place.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "500+", label: "Centers", label_bn: "সেন্টার" },
              { value: "10K+", label: "Students", label_bn: "শিক্ষার্থী" },
              { value: "৳2M+", label: "Fees Collected", label_bn: "ফি সংগ্রহ" },
            ].map((s) => (
              <div key={s.label} className="rounded-lg bg-white/10 p-3 text-center">
                <div className="text-xl font-bold">{s.value}</div>
                <div className="text-xs text-green-300">{s.label}</div>
                <div className="text-xs text-green-400">{s.label_bn}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
            <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">SF</div>
            <div>
              <p className="text-sm font-semibold">Shafiqul Islam Fahim</p>
              <p className="text-xs text-green-400">Creator · TuitionPro 2026</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">{APP_NAME}</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
