import Portal from "@/components/portal";
import { PageFeedback } from "@/components/page-feedback";
import ServerList from "./server-list";

export const metadata = {
  title: "Онлайн серверов Lineage 2 — Main, Essence и Special Project",
  alternates: { canonical: "/lineage-2/online" },
};

export default function OnlinePage() {
  return <Portal current="/lineage-2/online">
    <main className="rp-online">
      <h1>Онлайн серверов</h1>
      <ServerList/>
      <PageFeedback pageKey="/lineage-2/online"/>
    </main>
  </Portal>;
}
