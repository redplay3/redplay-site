import Portal from "@/components/portal";
import { PageFeedback } from "@/components/page-feedback";
import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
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
      <div className={styles.heroKicker}><FlaskConical size={17}/> REDPLAY TESTS</div>
      <h1>Тесты Lineage 2</h1>
      <p>Сравниваем классы и локации по опыту и адене за час.</p>
      <PageFeedback pageKey="/lineage-2/tests"/>
    </div></section>

    <section className={styles.catalogSection}><div className={styles.catalogWrap}>
      <TestsCatalog tests={redplayTests}/>
      <div className={styles.architectureNote}><strong>Как читать результаты</strong><p>Сначала выберите цель — опыт или адену. Затем проверьте длительность серии, версию игры и насколько ваш персонаж похож на тестовый. Короткий замер помогает выбрать направление, длинный — увереннее оценить стабильный фарм.</p></div>
    </div></section>
  </main></Portal>;
}
