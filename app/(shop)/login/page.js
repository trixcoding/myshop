import { redirect } from "next/navigation";
import { getCurrent } from "@/auth/auth";
import LoginComponent from "./loginComponent";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrent();

  if (user) {
    redirect("/dashboard");
  }

  return <LoginComponent />;
}
