import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const workspaces = await prisma.workspace.findMany({
      where: { owner_id: Number((session.user as any).id) },
      include: { lists: true }
    });

    return NextResponse.json(workspaces);
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { name, description } = await req.json();
    if (!name) return NextResponse.json({ error: { message: "Name is required" } }, { status: 400 });

    const workspace = await prisma.workspace.create({
      data: {
        name,
        description,
        owner_id: Number((session.user as any).id)
      }
    });

    return NextResponse.json(workspace, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
