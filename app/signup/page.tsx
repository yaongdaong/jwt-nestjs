'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const onSingup = async (e: React.FormEvent) => {
        e.preventDefault();

        const res = await fetch('/api/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                password,
            }),
        });
        const data = await res.json();

        if (res.ok) {
            alert('회원가입 성공');
            router.push('/login');
        } else {
            alert(data.message);
        }
    };
    return (
        <div>
            <h1>회원가입</h1>
            <form onSubmit={onSingup}>
                <input
                    type='email'
                    placeholder='이메일'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <br />
                <input
                    type='password'
                    placeholder='비밀번호'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <br />
                <button type='submit'>회원가입</button>
            </form>
        </div>
    );
}
