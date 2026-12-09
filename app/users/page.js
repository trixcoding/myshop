import { getUsers } from "@/app/neon";
import { Suspense } from "react";
import AddUserForm from "./addUser";
import DeleteBtn from "./DeleteBtn";

async function UsersList() {
  const users = await getUsers();
  return (
    <div className="flex flex-col justify-center items-center text-center space-y-4 m-auto h-screen">
      {users.map((user) => (
        <div key={user.id}>
          <p>
            {user.name} - {user.email}
          </p>
          <DeleteBtn id={user.id} />
        </div>
      ))}
    </div>
  );
}

export default async function Page() {
  return (
    <div>
      <AddUserForm />
      <Suspense
        fallback={<div className="text-center">درحال دریافت لیست کاربران</div>}
      >
        <UsersList />
      </Suspense>
    </div>
  );
}
