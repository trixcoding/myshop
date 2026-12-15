import { getCurrent } from "../../auth/auth";
import { redirect } from "next/navigation";

export default async function DashboardAuth({ children }) {
  const userSession = await getCurrent();

  if (!userSession) {
    redirect("/login");
  }

  return <main>{children}</main>;
}
