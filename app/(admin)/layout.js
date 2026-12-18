import AdminHeader from "./AdminHeader";

export default async function AdminLayout({ children }) {
  return (
    <>
      <AdminHeader />
      {children}
    </>
  );
}
