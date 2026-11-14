import { Suspense } from "react";
import SolplaceLogsEdit from "@/components/solplace-logs/edit";

export default function Page() {
  return (
    <Suspense>
      <SolplaceLogsEdit />
    </Suspense>
  );
}