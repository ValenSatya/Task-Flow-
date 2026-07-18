import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await props.params;
    const { tagIds } = await req.json(); // Array of tag IDs to sync

    const task = await prisma.task.update({
      where: { id: Number(id) },
      data: {
        tags: {
          set: tagIds.map((tagId: number) => ({ id: tagId }))
        }
      },
      include: {
        tags: true
      }
    });

    return NextResponse.json(task);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
