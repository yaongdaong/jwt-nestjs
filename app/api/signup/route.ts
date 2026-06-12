// app/api/signup/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    const { email, password } = await req.json();
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        return NextResponse.json({ message: '이미 가입된 이메일입니다.' }, { status: 400 });
    }
    // 비밀번호 암호화
    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({ data: { email, password: hashedPassword } });

    return NextResponse.json({
        message: '회원가입 완료',
    });
}
