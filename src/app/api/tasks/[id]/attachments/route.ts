import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { id } = await params;
    const taskId = parseInt(id);
    
    // Check if task exists and user has permission
    const task = await prisma.task.findUnique({ where: { id: taskId }, include: { list: { include: { workspace: true } } } });
    if (!task || task.list.workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Task not found or unauthorized" } }, { status: 404 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ error: { message: "No file provided" } }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Create unique filename
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${taskId}-${Date.now()}-${sanitizedName}`;
    const attachmentsDir = path.join(process.cwd(), 'public', 'attachments');
    
    // Ensure directory exists
    try {
      await fs.access(attachmentsDir);
    } catch {
      await fs.mkdir(attachmentsDir, { recursive: true });
    }
    
    const filePath = path.join(attachmentsDir, filename);
    await fs.writeFile(filePath, buffer);
    const fileUrl = `/attachments/${filename}`;

    const attachment = await prisma.attachment.create({
      data: {
        task_id: taskId,
        file_name: file.name,
        file_url: fileUrl,
        file_size: file.size,
        file_type: file.type,
      }
    });

    return NextResponse.json(attachment, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
