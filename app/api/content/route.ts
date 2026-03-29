import { NextRequest, NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const TOKEN_SECRET = process.env.TOKEN_SECRET ?? "my-secret-token-2024";
const DATA_PATH = join(process.cwd(), "data", "content.json");

function isAuthorized(request: NextRequest) {
  return request.cookies.get("admin_token")?.value === TOKEN_SECRET;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }
  const content = JSON.parse(readFileSync(DATA_PATH, "utf-8"));
  return NextResponse.json(content);
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }
  const body = await request.json();
  writeFileSync(DATA_PATH, JSON.stringify(body, null, 2), "utf-8");
  return NextResponse.json({ success: true });
}
