import Portal from "@/components/portal";

export const metadata = {
  title: "Видео и стримы по Lineage 2",
  alternates: { canonical: "/lineage-2/videos" }
};
export default function Videos(){
  return <Portal current="/lineage-2/videos"/>;
}
