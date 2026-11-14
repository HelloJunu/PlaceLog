import { Suspense } from "react";
import SolplaceLogsNew from "@/components/solplace-logs/new";

export default function Page() {
  return (
    <Suspense>
      <SolplaceLogsNew />
    </Suspense>
  );
}