import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { workspace_id, name, color } = await req.json();
    if (!workspace_id || !name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const tag = await prisma.tag.create({
      data: {
        workspace_id: Number(workspace_id),
        name,
        color: color || "gray"
      }
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
