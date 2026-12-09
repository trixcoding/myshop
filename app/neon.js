import "server-only";
import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL);

export async function getTime() {
  const [data] = await sql`SELECT NOW() AS current_time`;

  return data.current_time;
}

export async function getUsers() {
  const users = await sql`SELECT * FROM users`;
  return users;
}

export async function deleteUser(id) {
  const users = await sql`DELETE FROM users WHERE id = ${id} RETURNING *`;
  return users;
}
export async function addUser(name, email) {
  const users =
    await sql`INSERT INTO users (name, email) VALUES (${name}, ${email}) RETURNING *`;
  return users;
}
