// app/api/login/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

const SECRET_KEY = process.env.JWT_SECRET!;

export async function POST(req: Request) {
    const { email, password } = await req.json();

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        return NextResponse.json({ message: '이메일 없음' }, { status: 401 });
    }
    // 예시 DB 유저
    // const user = {
    //     id: 1,
    //     email: 'test@test.com',
    //     password: await bcrypt.hash('1234', 10),
    // };

    // 이메일 확인
    // if (email !== user.email) {
    //     return NextResponse.json({ message: '이메일 없음' }, { status: 401 });
    // }

    // 비밀번호 비교
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return NextResponse.json({ message: '비밀번호 틀림' }, { status: 401 });
    }

    // JWT 발급
    const token = jwt.sign(
        {
            userId: user.id,
            email: user.email,
        },
        SECRET_KEY,
        { expiresIn: '1h' },
    );

    const response = NextResponse.json({
        message: '로그인 성공',
    });

    // 쿠키 저장
    response.cookies.set('token', token, {
        httpOnly: true,
        path: '/',
    });

    return response;
}
