// Explicit, low-volume live check. Does not run as part of unit tests.
const fs = require("node:fs");
const path = require("node:path");
require("reflect-metadata");
const { ConfigService } = require("@nestjs/config");
const { CfaSandboxService } = require("../dist/ingestion/cfa-sandbox.service");
async function main() {
  const file = path.resolve(__dirname, "../../../.env.sandbox.local");
  const values = fs.existsSync(file) ? Object.fromEntries(fs.readFileSync(file, "utf8")
    .split(/\r?\n/).filter((line) => /^[A-Z_]+=/.test(line)).map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index), line.slice(index + 1)];
    })) : {};
  const sandbox = new CfaSandboxService(new ConfigService({ ...values, ...process.env }));
  const translation = await sandbox.translateToEnglish("አዲስ አበባ የኢትዮጵያ ዋና ከተማ ናት።", "am");
  console.log("Amharic translation:", translation);
  const embedding = await sandbox.embed("Addis Ababa is the capital of Ethiopia.");
  console.log("Embedding dimensions:", embedding.length);
  const scores = await sandbox.score("Addis Ababa is the capital of Ethiopia.", "Ethiopia's capital is Addis Ababa.");
  console.log("Evidence scores:", scores);
  if (!/Addis Ababa/i.test(translation) || scores.entailment < 0.45) throw new Error("Live quality check failed");
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
