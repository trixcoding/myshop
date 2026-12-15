import DashboardHeader from "@/(shop)/dashboard/DashboardHeader";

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
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </>
  );
}
