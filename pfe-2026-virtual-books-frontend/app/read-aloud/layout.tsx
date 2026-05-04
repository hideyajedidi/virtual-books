import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "اقرأ بصوت عالٍ – Virtual Books",
  description: "تدريب القراءة الجهرية للأطفال مع تقييم فوري بالذكاء الاصطناعي",
};

export default function ReadAloudLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
