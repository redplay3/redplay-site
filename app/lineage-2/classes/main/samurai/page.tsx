import ClassPage from "@/components/realm/class-page";
const path = "/lineage-2/classes/main/samurai";
export const metadata = {
  title: "Самурай в Lineage 2 Main — сборки, умения и Камни Рун",
  description:
    "Подбери экипировку, посчитай Камни Рун, проверь откат Знамения и атрибут для соло-фарма.",
  alternates: { canonical: path },
};
export const revalidate = 300;
export default function SamuraiPage() {
  return <ClassPage id="samurai" />;
}
