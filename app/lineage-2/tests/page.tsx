import Portal from "@/components/portal";
import type { Metadata } from "next";
import { TestsCatalog } from "@/components/tests/tests-catalog";
import { redplayTests } from "@/lib/tests/data";

export const metadata: Metadata = {
  title: "Тесты Lineage 2 — сравнения классов и локаций",
  description: "Сравнения классов и локаций на основе реальных игровых замеров RedPlay.",
  alternates: { canonical: "/lineage-2/tests" },
};

export default function TestsPage() {
  return <Portal current="/lineage-2/tests"><main className="wrap testArchive">
    <TestsCatalog tests={redplayTests}/>
  </main></Portal>;
}
