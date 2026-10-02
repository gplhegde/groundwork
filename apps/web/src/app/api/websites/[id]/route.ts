import { getPagesByWebsite, getWebsiteById } from "@groundwork/db";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const website = await getWebsiteById(id);
  if (!website) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const sitePages = await getPagesByWebsite(id);

  return NextResponse.json({ ...website, pages: sitePages });
}
