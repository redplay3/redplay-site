import ClassPage from "@/components/realm/class-page";
const path = "/lineage-2/classes/main/warg";
export const metadata = {
  title: "Варг в Lineage 2 Main — инстинкты, сборки и Камни Рун",
  description:
    "Выбери пару инстинктов, настрой автоохоту и сравни сборки Варга. Рассчитай расход Камней Рун, откат Силы Инстинкта и атрибут для своего спота.",
  alternates: { canonical: path },
};
export const revalidate = 300;
export default function WargPage() {
  return <ClassPage id="warg" />;
}
