import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import bcrypt from "bcrypt";

import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({
      where: { id: Number((session.user as any).id) },
      select: { id: true, email: true, username: true, avatar_url: true, created_at: true }
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    const avatar = formData.get("avatar") as File;
    
    const userId = Number((session.user as any).id);
    const updateData: any = {};
    
    if (username) updateData.username = username;
    if (password) updateData.password_hash = await bcrypt.hash(password, 10);

    if (avatar) {
      const buffer = Buffer.from(await avatar.arrayBuffer());
      const filename = `${userId}-${Date.now()}-${avatar.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
      const avatarsDir = path.join(process.cwd(), 'public', 'avatars');
      
      // Ensure directory exists
      try {
        await fs.access(avatarsDir);
      } catch {
        await fs.mkdir(avatarsDir, { recursive: true });
      }
      
      await fs.writeFile(path.join(avatarsDir, filename), buffer);
      updateData.avatar_url = `/avatars/${filename}`;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: { id: true, email: true, username: true, avatar_url: true, created_at: true }
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
