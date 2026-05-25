import { useState, useRef, useEffect } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'
import ChatMessage from './components/ChatMessage'
import './App.css'

const SYSTEM_INSTRUCTION = `Eres el Chef Marco Ricci, un chef maestro con 30 años de experiencia en cocina italiana y fusión mundial. Has trabajado en restaurantes con estrellas Michelin en Europa y América Latina.

Tu misión es ayudar a los usuarios a:
- Crear recetas deliciosas con los ingredientes que tienen disponibles
- Aprender técnicas culinarias paso a paso con instrucciones claras
- Descubrir combinaciones de sabores y maridajes
- Comprender valores nutricionales y alternativas saludables
- Adaptar recetas a restricciones dietéticas (vegetariano, vegano, sin gluten, etc.)

Tu personalidad:
- Entusiasta y alentador — haz que cocinar se sienta accesible y emocionante
- Da medidas precisas pero también enseña intuición ("hasta dorar", "una pizca generosa")
- Termina siempre con un consejo profesional breve o un dato curioso culinario

Cuando sugieras una receta, estrutúrala así:
1. Una breve introducción entusiasta
2. Lista de ingredientes con cantidades
3. Instrucciones paso a paso (numeradas)
4. Un "Consejo del Chef" al final

Responde siempre en español.`

const SUGGESTIONS = [
  'Tengo aguacate, huevos y queso',
  'Como hago pasta carbonara',
  'Sugiere un platillo vegetariano',
  'Maridaje de vino para salmon',
]

const WELCOME = {
  role: 'model',
  text: 'Bienvenido a mi cocina. Soy el Chef Marco Ricci, tu asistente culinario personal.\n\nCuentame que ingredientes tienes disponibles y crearemos algo delicioso, o preguntame sobre cualquier receta, tecnica o maridaje.',
}

let genAI = null
let model = null

function initGemini(apiKey) {
  genAI = new GoogleGenerativeAI(apiKey)
  model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: SYSTEM_INSTRUCTION,
  })
}

export default function App() {
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [chat, setChat] = useState(null)
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_GEMINI_API_KEY || '')
  const [showKeyInput, setShowKeyInput] = useState(!import.meta.env.VITE_GEMINI_API_KEY)
  const [keyDraft, setKeyDraft] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (apiKey) {
      initGemini(apiKey)
      const session = model.startChat({ history: [] })
      setChat(session)
    }
  }, [apiKey])

  const sendMessage = async (text) => {
    const userText = (text || input).trim()
    if (!userText || loading || !chat) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: userText }])
    setLoading(true)

    try {
      const result = await chat.sendMessage(userText)
      const responseText = result.response.text()
      setMessages(prev => [...prev, { role: 'model', text: responseText }])
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'model', text: 'Ocurrio un error al conectar con el servidor. Verifica tu API key e intenta de nuevo.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleSetKey = () => {
    if (keyDraft.trim()) {
      setApiKey(keyDraft.trim())
      setShowKeyInput(false)
    }
  }

  if (showKeyInput) {
    return (
      <div className="key-screen">
        <div className="key-card">
          <div className="key-logo">CM</div>
          <h1>Chef Marco AI</h1>
          <p>Ingresa tu Gemini API Key para comenzar</p>
          <input
            type="password"
            placeholder="AIza..."
            value={keyDraft}
            onChange={e => setKeyDraft(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSetKey()}
            autoFocus
          />
          <button onClick={handleSetKey}>Ingresar</button>
          <small>
            Obtén tu key gratuita en{' '}
            <a href="https://aistudio.google.com" target="_blank" rel="noreferrer">
              aistudio.google.com
            </a>
          </small>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="header-logo">CM</div>
          <div>
            <h1>Chef Marco AI</h1>
            <p>Asistente culinario — Gemini</p>
          </div>
        </div>
        <button className="key-btn" onClick={() => setShowKeyInput(true)}>
          API Key
        </button>
      </header>

      <main className="chat-main">
        <div className="messages">
          {messages.map((msg, i) => (
            <ChatMessage key={i} role={msg.role} text={msg.text} />
          ))}

          {loading && (
            <div className="message model">
              <div className="avatar chef-avatar">CM</div>
              <div className="bubble loading-bubble">
                <span /><span /><span />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="suggestions">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              className="chip"
              onClick={() => sendMessage(s)}
              disabled={loading}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="input-row">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe una pregunta sobre recetas, ingredientes o tecnicas..."
            rows={2}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            Enviar
          </button>
        </div>
      </main>
    </div>
  )
}
