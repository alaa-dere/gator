import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName: string;
};

// Helper functions
function getConfigFilePath(): string {
  return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const data = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName, // تأكد أنها string مش array
  };
  fs.writeFileSync(getConfigFilePath(), JSON.stringify(data, null, 2), "utf-8");
}

function validateConfig(rawConfig: any): Config {
  if (
    typeof rawConfig !== "object" ||
    typeof rawConfig.db_url !== "string" ||
    typeof rawConfig.current_user_name !== "string"  // تأكد من string
  ) {
    throw new Error("Invalid config file");
  }
  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}

// Exported functions
export function readConfig(): Config {
  const rawData = fs.readFileSync(getConfigFilePath(), "utf-8");
  const parsed = JSON.parse(rawData);
  return validateConfig(parsed);
}

export function setUser(userName: string, dbUrl?: string): void {
  let cfg: Config;
  try {
    cfg = readConfig();
  } catch {
    cfg = { dbUrl: dbUrl || "", currentUserName: "" };
  }
  cfg.currentUserName = userName;
  if (dbUrl) cfg.dbUrl = dbUrl;
  writeConfig(cfg);
}
