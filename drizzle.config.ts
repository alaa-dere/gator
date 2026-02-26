import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "src/schema.ts",
  out: "drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgres://alaa:postgres@localhost:5432/gator?sslmode=disable", // مصحح
  },
});
