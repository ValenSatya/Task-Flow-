import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { name, color_code, workspace_id } = await req.json();
    if (!name || !workspace_id || !color_code) return NextResponse.json({ error: { message: "Missing required fields" } }, { status: 400 });

    const workspace = await prisma.workspace.findUnique({ where: { id: workspace_id } });
    if (!workspace || workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Unauthorized for this workspace" } }, { status: 403 });
    }

    const list = await prisma.list.create({
      data: {
        name,
        color_code,
        workspace_id
      }
    });

    return NextResponse.json(list, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
