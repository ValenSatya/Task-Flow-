import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { task_id, title } = await req.json();
    if (!task_id || !title) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const subtask = await prisma.subtask.create({
      data: {
        task_id: Number(task_id),
        title
      }
    });

    return NextResponse.json(subtask, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
