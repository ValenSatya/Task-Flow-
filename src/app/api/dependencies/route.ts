import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { source_id, target_id } = await req.json();

    // Check if edge already exists
    const existing = await prisma.taskDependency.findFirst({
      where: { source_id, target_id }
    });

    if (existing) {
      return NextResponse.json(existing);
    }

    const dependency = await prisma.taskDependency.create({
      data: {
        source_id,
        target_id
      }
    });

    return NextResponse.json(dependency);
  } catch (error) {
    console.error("Failed to create dependency", error);
    return NextResponse.json({ error: "Failed to create dependency" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { source_id, target_id } = await req.json();

    await prisma.taskDependency.deleteMany({
      where: {
        source_id,
        target_id
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete dependency", error);
    return NextResponse.json({ error: "Failed to delete dependency" }, { status: 500 });
  }
}
