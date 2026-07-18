import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { promises as fs } from 'fs';
import path from 'path';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string, attachmentId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { id, attachmentId } = await params;
    const taskId = parseInt(id);
    const attachId = parseInt(attachmentId);
    
    // Check permission
    const task = await prisma.task.findUnique({ where: { id: taskId }, include: { list: { include: { workspace: true } } } });
    if (!task || task.list.workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Task not found or unauthorized" } }, { status: 404 });
    }

    const attachment = await prisma.attachment.findUnique({ where: { id: attachId } });
    if (!attachment || attachment.task_id !== taskId) {
       return NextResponse.json({ error: { message: "Attachment not found" } }, { status: 404 });
    }

    // Delete file from disk
    try {
      // attachment.file_url is like "/attachments/123-filename.png"
      const fileName = attachment.file_url.split('/').pop();
      if (fileName) {
        const filePath = path.join(process.cwd(), 'public', 'attachments', fileName);
        await fs.unlink(filePath);
      }
    } catch (e) {
      console.warn("Could not delete file from disk:", e);
    }

    await prisma.attachment.delete({ where: { id: attachId } });

    return NextResponse.json({ message: "Attachment deleted" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
