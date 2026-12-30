const fs = require("node:fs");
const path = require("node:path");

const replitConfig = fs.readFileSync(path.resolve(__dirname, "../../../.replit"), "utf8");
const publicKeys = [
  "EXPO_PUBLIC_SUPABASE_URL",
  "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
];
const envLines = [];

for (const key of publicKeys) {
  const match = replitConfig.match(new RegExp(`^${key}\\s*=\\s*"([^"]+)"\\s*$`, "m"));
  if (!match) throw new Error(`Missing ${key} in .replit`);
  envLines.push(`${key}=${match[1]}`);
}

fs.writeFileSync(path.resolve(__dirname, "../.env.local"), `${envLines.join("\n")}\n`);
process.stdout.write(`${envLines.join("\n")}\n`);
