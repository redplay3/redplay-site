import Portal from "@/components/portal";
import { PageFeedback } from "@/components/page-feedback";
import type { Metadata } from "next";
import { TestsCatalog } from "@/components/tests/tests-catalog";
import { redplayTests } from "@/lib/tests/data";
import styles from "./tests.module.css";

export const metadata: Metadata = {
  title: "RedPlay Tests — реальные замеры Lineage 2",
  description: "Сравнения классов и локаций на основе реальных игровых замеров RedPlay.",
  alternates: { canonical: "/lineage-2/tests" },
};

export default function TestsPage() {
  return <Portal current="/lineage-2/tests"><main className={styles.page}>

    <section className={styles.catalogHero}><div className={styles.catalogHeroInner}>
      <div className="rp-catalog-title"><h1>Тесты Lineage 2</h1><PageFeedback pageKey="/lineage-2/tests"/></div>
      <p>Сравниваем классы и локации по опыту и адене за час.</p>
    </div></section>

    <section className={styles.catalogSection}><div className={styles.catalogWrap}>
      <TestsCatalog tests={redplayTests}/>
    </div></section>
  </main></Portal>;
}
