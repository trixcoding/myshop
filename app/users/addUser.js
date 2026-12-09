"use client";
import { useActionState } from "react";
import { addUserAction } from "./action";
export default function AddUserForm() {
  const [state, formAction, isPending] = useActionState(addUserAction, {
    success: null,
    error: null,
  });
  return (
    <form
      action={formAction}
      className="flex flex-col items-center text-center gap-4 m-auto"
    >
      <input type="text" name="name" placeholder="Name" />
      <input type="email" name="email" placeholder="Email" />
      <button type="submit" disabled={isPending}>
        {isPending ? "Adding..." : "Add User"}
      </button>
      {state.success && <p>User added successfully!</p>}
      {state.error && <p>{state.error}</p>}
    </form>
  );
}
