import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { canvas_x, canvas_y } = await req.json();

    const task = await prisma.task.update({
      where: { id: parseInt(params.id) },
      data: {
        canvas_x,
        canvas_y
      }
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error("Failed to update task position", error);
    return NextResponse.json({ error: "Failed to update task position" }, { status: 500 });
  }
}
