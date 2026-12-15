import DashboardHeader from "@/(shop)/dashboard/DashboardHeader";
import { LoadingSkeleton } from "@/loadingskeleton";
import { Suspense } from "react";

export default function ShopLayout({ children }) {
  return (
    <>
      <DashboardHeader />

      <main
        className="
        pt-5
        pb-24
        px-4

        sm:px-6
        md:pt-24
        md:pb-10
        md:px-8

        lg:px-10
        lg:pt-28

        xl:px-0
      "
      >
        <Suspense fallback={<LoadingSkeleton />}>
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </Suspense>
      </main>
    </>
  );
}
