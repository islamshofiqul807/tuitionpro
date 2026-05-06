-- ============================================================
-- TuitionPro - Database Schema + RLS Policies
-- Run this in Supabase SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Centers table (one per user account)
CREATE TABLE IF NOT EXISTS public.centers (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  name_bn      TEXT,
  owner_name   TEXT,
  phone        TEXT,
  email        TEXT,
  address      TEXT,
  district     TEXT,
  plan         TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Batches table
CREATE TABLE IF NOT EXISTS public.batches (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id    UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  class_level  TEXT,
  schedule     TEXT,
  teacher      TEXT,
  room         TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Students table
CREATE TABLE IF NOT EXISTS public.students (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id    UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  name_bn      TEXT,
  phone        TEXT,
  parent_phone TEXT,
  class_level  TEXT,
  batch        TEXT,
  monthly_fee  NUMERIC DEFAULT 0,
  address      TEXT,
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS public.attendance (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id    UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  student_id   UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  date         DATE NOT NULL,
  status       TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'leave')),
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, date)
);

-- Fees table
CREATE TABLE IF NOT EXISTS public.fees (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id    UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  student_id   UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  month        INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year         INTEGER NOT NULL,
  amount       NUMERIC NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'unpaid', 'partial', 'waived')),
  paid_date    DATE,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, month, year, center_id)
);

-- Exams table
CREATE TABLE IF NOT EXISTS public.exams (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id    UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  title_bn     TEXT,
  exam_type    TEXT,
  subject      TEXT,
  class_level  TEXT,
  date         DATE NOT NULL,
  total_marks  INTEGER DEFAULT 100,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Results table
CREATE TABLE IF NOT EXISTS public.results (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id       UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  exam_id         UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id      UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  marks_obtained  NUMERIC DEFAULT 0,
  total_marks     INTEGER DEFAULT 100,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(exam_id, student_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id    UUID NOT NULL REFERENCES public.centers(id) ON DELETE CASCADE,
  student_id   UUID REFERENCES public.students(id) ON DELETE SET NULL,
  type         TEXT NOT NULL,
  message      TEXT NOT NULL,
  sent         BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_students_center_id ON public.students(center_id);
CREATE INDEX IF NOT EXISTS idx_attendance_center_date ON public.attendance(center_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_fees_center_id ON public.fees(center_id);
CREATE INDEX IF NOT EXISTS idx_fees_student_id ON public.fees(student_id);
CREATE INDEX IF NOT EXISTS idx_fees_month_year ON public.fees(month, year);
CREATE INDEX IF NOT EXISTS idx_exams_center_id ON public.exams(center_id);
CREATE INDEX IF NOT EXISTS idx_results_exam_id ON public.results(exam_id);
CREATE INDEX IF NOT EXISTS idx_batches_center_id ON public.batches(center_id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_centers BEFORE UPDATE ON public.centers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_students BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- AUTO-CREATE CENTER ON SIGNUP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.centers (user_id, name, owner_name, phone, plan)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'center_name', 'My Tuition Center'),
    COALESCE(NEW.raw_user_meta_data->>'owner_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'free'
  ) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Centers policies
CREATE POLICY "centers_own" ON public.centers FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Students policies (via center ownership)
CREATE POLICY "students_own" ON public.students FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));

-- Batches policies
CREATE POLICY "batches_own" ON public.batches FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));

-- Attendance policies
CREATE POLICY "attendance_own" ON public.attendance FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));

-- Fees policies
CREATE POLICY "fees_own" ON public.fees FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));

-- Exams policies
CREATE POLICY "exams_own" ON public.exams FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));

-- Results policies
CREATE POLICY "results_own" ON public.results FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));

-- Notifications policies
CREATE POLICY "notifications_own" ON public.notifications FOR ALL
  USING (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()))
  WITH CHECK (center_id IN (SELECT id FROM public.centers WHERE user_id = auth.uid()));
