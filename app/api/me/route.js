import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const SECRET_KEY = process.env.JWT_SECRET;

export async function GET() {
    const cookiesStore = await cookies();

    const token = cookiesStore.get('token')?.value;

    if (!token) {
        return NextResponse.json({ message: '로그인 안됨' }, { status: 401 });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        return NextResponse.json(decoded);
    } catch {
        return NextResponse.json({ message: '토큰 만료' }, { status: 401 });
    }
}
