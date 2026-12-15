import { Suspense } from "react";
import DashboardAuth from "./dashboardauth";
import { LoadingSkeleton } from "@/loadingskeleton";

export default function DashboardLayout({ children }) {
  return (
    <>
      <Suspense fallback={<LoadingSkeleton />}>
        <DashboardAuth>{children}</DashboardAuth>
      </Suspense>
    </>
  );
}
