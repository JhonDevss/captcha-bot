import { readFile, writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = __filename.substring(0, __filename.lastIndexOf("\\"));
const dataDir = join(__dirname, "../../data");

export interface VerificationConfig {
  guildId: string;
  verifyType: "captcha" | "button";
  verifyRoleId: string;
  panelChannelId: string;
  logChannelId?: string;
  panelMessage: string;
  panelColor: string;
  panelImageUrl?: string;
}

export interface VerificationAttempt {
  guildId: string;
  userId: string;
  type: "captcha" | "button";
  status: "success" | "failed";
  attempt?: number;
  timestamp: string;
}

async function ensureDataDir() {
  try {
    await mkdir(dataDir, { recursive: true });
  } catch {
    // Directory already exists
  }
}

async function readConfigFile(): Promise<Record<string, VerificationConfig>> {
  await ensureDataDir();
  const filePath = join(dataDir, "verification-configs.json");

  try {
    const content = await readFile(filePath, "utf-8");
    return JSON.parse(content);
  } catch {
    return {};
  }
}

async function writeConfigFile(
  configs: Record<string, VerificationConfig>,
): Promise<void> {
  await ensureDataDir();
  const filePath = join(dataDir, "verification-configs.json");
  await writeFile(filePath, JSON.stringify(configs, null, 2));
}

async function readAttemptsFile(): Promise<VerificationAttempt[]> {
  await ensureDataDir();
  const filePath = join(dataDir, "verification-attempts.json");

  try {
    const content = await readFile(filePath, "utf-8");
    return JSON.parse(content);
  } catch {
    return [];
  }
}

async function writeAttemptsFile(
  attempts: VerificationAttempt[],
): Promise<void> {
  await ensureDataDir();
  const filePath = join(dataDir, "verification-attempts.json");
  await writeFile(filePath, JSON.stringify(attempts, null, 2));
}

export async function ensureVerificationConfig(
  guildId: string,
): Promise<VerificationConfig> {
  const configs = await readConfigFile();

  if (!configs[guildId]) {
    configs[guildId] = {
      guildId,
      verifyType: "button",
      verifyRoleId: "",
      panelChannelId: "",
      panelMessage: "Clique no botão abaixo para se verificar",
      panelColor: "#5865F2",
    };
    await writeConfigFile(configs);
  }

  return configs[guildId];
}

export async function saveVerificationConfig(
  config: VerificationConfig,
): Promise<VerificationConfig> {
  const configs = await readConfigFile();
  configs[config.guildId] = config;
  await writeConfigFile(configs);
  return config;
}

export async function getVerificationConfig(
  guildId: string,
): Promise<VerificationConfig | null> {
  const configs = await readConfigFile();
  return configs[guildId] || null;
}

export async function logVerificationAttempt(
  attempt: VerificationAttempt,
): Promise<void> {
  const attempts = await readAttemptsFile();
  attempts.push(attempt);
  await writeAttemptsFile(attempts);
}

export async function getUserVerificationAttempts(
  guildId: string,
  userId: string,
  days: number = 7,
): Promise<VerificationAttempt[]> {
  const attempts = await readAttemptsFile();
  const since = new Date();
  since.setDate(since.getDate() - days);

  return attempts
    .filter(
      (a) =>
        a.guildId === guildId &&
        a.userId === userId &&
        new Date(a.timestamp) >= since,
    )
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
}
