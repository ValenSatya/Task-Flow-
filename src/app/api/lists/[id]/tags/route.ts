import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await props.params;
    const list = await prisma.list.findUnique({
      where: { id: Number(id) },
      select: { workspace_id: true }
    });

    if (!list) return NextResponse.json({ error: "List not found" }, { status: 404 });

    const tags = await prisma.tag.findMany({
      where: { workspace_id: list.workspace_id }
    });

    return NextResponse.json(tags);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
