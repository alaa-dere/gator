// src/handlers.ts

import { db } from "./index";
import { users } from "./schema";

// مثال handler لتسجيل الدخول
export async function handlerLogin(args: string[]) {
  const [username, password] = args;
  if (!username || !password) {
    console.log("Usage: login <username> <password>");
    return;
  }

  const user = await db.select().from(users).where(users.username.eq(username)).get();
  if (!user) {
    console.log("User not found");
    return;
  }

  if (user.password !== password) {
    console.log("Wrong password");
    return;
  }

  console.log("Login successful!");
}

// مثال handler للتسجيل
export async function handlerRegister(args: string[]) {
  const [username, password] = args;
  if (!username || !password) {
    console.log("Usage: register <username> <password>");
    return;
  }

  const existing = await db.select().from(users).where(users.username.eq(username)).get();
  if (existing) {
    console.log("User already exists");
    return;
  }

  await db.insert(users).values({ username, password });
  console.log("Registration successful!");
}
