"use client";

import { handleClickAction } from "./action";

export default function DeleteBtn({ id }) {
  async function handleDelete(id) {
    await handleClickAction(id);
  }
  return <button onClick={() => handleDelete(id)}>Delete</button>;
}
