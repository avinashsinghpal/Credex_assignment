import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseWorkloadWithLlm, redactSecrets } from "../src/lib/server/llm-client";

function loadEnvFile(filename: string) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!existsSync(fullPath)) return;
  const content = readFileSync(fullPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const provider = process.env.LLM_PROVIDER?.trim() || "(unset)";
  const model = process.env.LLM_MODEL?.trim() || "(unset)";
  const apiKey = process.env.LLM_API_KEY?.trim() || "";

  console.log(`Config: LLM_PROVIDER=${provider}, LLM_MODEL=${model}, LLM_API_KEY=${apiKey ? "[SET]" : "[MISSING]"}`);

  if (provider.toLowerCase() === "google" || provider.toLowerCase() === "gemini") {
    if (apiKey) {
      const modelsRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
        headers: { "x-goog-api-key": apiKey },
      });
      console.log(`Models list HTTP status: ${modelsRes.status}`);
      if (modelsRes.ok) {
        const modelsJson = (await modelsRes.json()) as {
          models?: Array<{ name: string; supportedGenerationMethods?: string[] }>;
        };
        const supported = (modelsJson.models ?? [])
          .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
          .map((m) => m.name.replace(/^models\//, ""));
        console.log(`generateContent models (${supported.length}): ${supported.slice(0, 12).join(", ")}`);
      } else {
        const errBody = await modelsRes.text().catch(() => "");
        console.log(`Models list error: ${redactSecrets(errBody.slice(0, 240), apiKey)}`);
      }
    }
  }

  const sample =
    "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";
  console.log("Running parseWorkloadWithLlm via shared adapter...");
  const result = await parseWorkloadWithLlm(sample);
  if (result.ok) {
    console.log(`Adapter result: OK (${result.data.lines.length} lines parsed)`);
    console.log(
      JSON.stringify(
        result.data.lines.map((l) => ({
          label: l.label,
          modelId: l.modelId,
          taskType: l.taskType,
          requestsPerMonth: l.requestsPerMonth,
        })),
        null,
        2
      )
    );
  } else {
    console.log(`Adapter result: FAILED code=${result.code} httpStatus=${result.httpStatus} message=${result.message}`);
  }
}

main().catch((err) => {
  console.error("check-llm failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
