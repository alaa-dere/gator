import { db } from "../index";
import { users } from "../schema";
import { eq } from "drizzle-orm";

export async function createUser(name: string) {
  const [result] = await db.insert(users).values({ name }).returning();
  return result;
}

export const getUserByName = async (name: string) => {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.name, name));
  
  return result[0];
};

// دالة جديدة لجلب كل المستخدمين
export async function getAllUsers() {
  const result = await db
    .select()
    .from(users)
    .orderBy(users.name); // ترتيب أبجدي
    
  return result;
}

export async function deleteAllUsers() {
  await db.delete(users);
  return { success: true, message: "All users deleted successfully" };
}
