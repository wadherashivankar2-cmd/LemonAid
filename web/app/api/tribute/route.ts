import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const BASE_TRIBUTE_COUNT = 65;
const DATA_FILE_PATH = path.join(process.cwd(), "data", "tributes.json");
const DEFAULT_COUNT = 4;

function getFallbackCount(): number {
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const raw = fs.readFileSync(DATA_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      if (typeof parsed.count === "number") return parsed.count;
    }
  } catch {}
  return DEFAULT_COUNT;
}

function saveFallbackCount(count: number): void {
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      DATA_FILE_PATH,
      JSON.stringify({ count }, null, 2),
      "utf-8",
    );
  } catch {}
}

let inMemoryCount: number | null = null;

function getCurrentCount(): number {
  if (inMemoryCount === null) {
    inMemoryCount = getFallbackCount();
  }
  return inMemoryCount;
}

export async function GET() {
  const count = getCurrentCount();
  return NextResponse.json({ count: BASE_TRIBUTE_COUNT + count });
}

export async function POST() {
  const next = getCurrentCount() + 1;
  inMemoryCount = next;
  saveFallbackCount(next);
  return NextResponse.json({ count: BASE_TRIBUTE_COUNT + next });
}
