export const APP_NAME = "TuitionPro";
export const APP_NAME_BN = "টিউশন প্রো";
export const APP_DESCRIPTION = "Complete Tuition Center Management System";
export const FREE_PLAN_STUDENT_LIMIT = parseInt(process.env.NEXT_PUBLIC_FREE_PLAN_STUDENT_LIMIT ?? "30", 10);

export const STUDENT_STATUS = [
  { value: "active", label: "Active", label_bn: "সক্রিয়", color: "bg-emerald-100 text-emerald-700" },
  { value: "inactive", label: "Inactive", label_bn: "নিষ্ক্রিয়", color: "bg-gray-100 text-gray-600" },
  { value: "suspended", label: "Suspended", label_bn: "স্থগিত", color: "bg-red-100 text-red-700" },
];

export const ATTENDANCE_STATUS = [
  { value: "present", label: "Present", label_bn: "উপস্থিত", color: "bg-emerald-100 text-emerald-700" },
  { value: "absent", label: "Absent", label_bn: "অনুপস্থিত", color: "bg-red-100 text-red-700" },
  { value: "late", label: "Late", label_bn: "দেরিতে", color: "bg-amber-100 text-amber-700" },
  { value: "leave", label: "Leave", label_bn: "ছুটি", color: "bg-blue-100 text-blue-700" },
];

export const FEE_STATUS = [
  { value: "paid", label: "Paid", label_bn: "পরিশোধিত", color: "bg-emerald-100 text-emerald-700" },
  { value: "unpaid", label: "Unpaid", label_bn: "বাকি", color: "bg-red-100 text-red-700" },
  { value: "partial", label: "Partial", label_bn: "আংশিক", color: "bg-amber-100 text-amber-700" },
  { value: "waived", label: "Waived", label_bn: "মওকুফ", color: "bg-blue-100 text-blue-700" },
];

export const CLASS_LEVELS = [
  { value: "class_1", label: "Class 1", label_bn: "শ্রেণী ১" },
  { value: "class_2", label: "Class 2", label_bn: "শ্রেণী ২" },
  { value: "class_3", label: "Class 3", label_bn: "শ্রেণী ৩" },
  { value: "class_4", label: "Class 4", label_bn: "শ্রেণী ৪" },
  { value: "class_5", label: "Class 5", label_bn: "শ্রেণী ৫" },
  { value: "class_6", label: "Class 6", label_bn: "শ্রেণী ৬" },
  { value: "class_7", label: "Class 7", label_bn: "শ্রেণী ৭" },
  { value: "class_8", label: "Class 8", label_bn: "শ্রেণী ৮" },
  { value: "class_9", label: "Class 9", label_bn: "শ্রেণী ৯" },
  { value: "class_10", label: "Class 10 (SSC)", label_bn: "শ্রেণী ১০ (এসএসসি)" },
  { value: "hsc_1", label: "HSC 1st Year", label_bn: "এইচএসসি ১ম বর্ষ" },
  { value: "hsc_2", label: "HSC 2nd Year", label_bn: "এইচএসসি ২য় বর্ষ" },
  { value: "university", label: "University", label_bn: "বিশ্ববিদ্যালয়" },
  { value: "admission", label: "Admission Test", label_bn: "ভর্তি পরীক্ষা" },
];

export const SUBJECTS = [
  { value: "bangla", label: "Bangla", label_bn: "বাংলা" },
  { value: "english", label: "English", label_bn: "ইংরেজি" },
  { value: "math", label: "Mathematics", label_bn: "গণিত" },
  { value: "science", label: "Science", label_bn: "বিজ্ঞান" },
  { value: "physics", label: "Physics", label_bn: "পদার্থবিজ্ঞান" },
  { value: "chemistry", label: "Chemistry", label_bn: "রসায়ন" },
  { value: "biology", label: "Biology", label_bn: "জীববিজ্ঞান" },
  { value: "ict", label: "ICT", label_bn: "আইসিটি" },
  { value: "accounting", label: "Accounting", label_bn: "হিসাববিজ্ঞান" },
  { value: "economics", label: "Economics", label_bn: "অর্থনীতি" },
  { value: "higher_math", label: "Higher Math", label_bn: "উচ্চতর গণিত" },
  { value: "geography", label: "Geography", label_bn: "ভূগোল" },
  { value: "history", label: "History", label_bn: "ইতিহাস" },
];

export const MONTHS = [
  { value: 1, label: "January", label_bn: "জানুয়ারি" },
  { value: 2, label: "February", label_bn: "ফেব্রুয়ারি" },
  { value: 3, label: "March", label_bn: "মার্চ" },
  { value: 4, label: "April", label_bn: "এপ্রিল" },
  { value: 5, label: "May", label_bn: "মে" },
  { value: 6, label: "June", label_bn: "জুন" },
  { value: 7, label: "July", label_bn: "জুলাই" },
  { value: 8, label: "August", label_bn: "আগস্ট" },
  { value: 9, label: "September", label_bn: "সেপ্টেম্বর" },
  { value: 10, label: "October", label_bn: "অক্টোবর" },
  { value: 11, label: "November", label_bn: "নভেম্বর" },
  { value: 12, label: "December", label_bn: "ডিসেম্বর" },
];

export const EXAM_TYPES = [
  { value: "weekly", label: "Weekly Test", label_bn: "সাপ্তাহিক পরীক্ষা" },
  { value: "monthly", label: "Monthly Exam", label_bn: "মাসিক পরীক্ষা" },
  { value: "midterm", label: "Mid-Term", label_bn: "অর্ধ-বার্ষিক" },
  { value: "final", label: "Final Exam", label_bn: "বার্ষিক পরীক্ষা" },
  { value: "model", label: "Model Test", label_bn: "মডেল টেস্ট" },
  { value: "mock", label: "Mock Exam", label_bn: "মক পরীক্ষা" },
];
