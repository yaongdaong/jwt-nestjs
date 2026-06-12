// app/chat/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

// 1. Supabase 클라이언트 초기화
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function ChatPage() {
  const [messages, setMessages] = useState<{ id: string; text: string }[]>([])
  const [inputText, setInputText] = useState('')

  useEffect(() => {
    // 2. 실시간 대화방(채팅 파이프라인) 개설 및 구독
    const channel = supabase
      .channel('room-1') // 'room-1'이라는 이름의 채팅방 생성
      .on('broadcast', { event: 'message' }, (payload) => {
        // 상대방이 보낸 메시지가 파이프를 통해 들어오면 리스트에 추가
        setMessages((prev) => [...prev, payload.payload])
      })
      .subscribe()

    // 페이지를 나갈 때 파이프라인 연결 해제
    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // 3. 메시지 전송 함수
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    const newMessage = { id: String(Date.now()), text: inputText }

    // 내 화면에 먼저 말풍선 띄우기
    setMessages((prev) => [...prev, newMessage])

    // 4. 파이프라인을 통해 같은 방('room-1')에 있는 다른 사람들에게 메시지 방송(Broadcast)하기
    await supabase.channel('room-1').send({
      type: 'broadcast',
      event: 'message',
      payload: newMessage,
    })

    setInputText('')
  }

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>⚡ 초간단 실시간 채팅</h2>
      <div style={{ border: '1px solid #ccc', height: '300px', overflowY: 'scroll', padding: '10px', marginBottom: '10px', backgroundColor: '#f9f9f9' }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ margin: '5px 0', padding: '5px 10px', backgroundColor: '#fff', borderRadius: '5px', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
            {msg.text}
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} style={{ display: 'flex', gap: '5px' }}>
        <input 
          type="text" 
          value={inputText} 
          onChange={(e) => setInputText(e.target.value)} 
          style={{ flex: 1, padding: '5px' }} 
          placeholder="메시지를 입력하세요..."
        />
        <button type="submit" style={{ padding: '5px 15px' }}>전송</button>
      </form>
    </div>
  )
}