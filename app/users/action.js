"use server";
import { revalidatePath } from "next/cache";
import { deleteUser, addUser } from "../neon.js";

export async function handleClickAction(id) {
   await deleteUser(id);
   revalidatePath("/users");
}

export async function addUserAction(prevState, formData) {
  const name = formData.get("name");
  const email = formData.get("email");

  try {
    await addUser(name, email);
    revalidatePath("/users");
    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("Add User Error:", error);

    return {
      success: false,
      error: "Failed to add user",
    };
  }
}