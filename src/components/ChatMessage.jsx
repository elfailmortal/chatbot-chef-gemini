export default function ChatMessage({ role, text }) {
  const isChef = role === 'model'

  const formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>')

  return (
    <div className={`message ${role}`}>
      <div className={`avatar ${isChef ? 'chef-avatar' : 'user-avatar'}`}>
        {isChef ? 'CM' : 'Tu'}
      </div>
      <div
        className="bubble"
        dangerouslySetInnerHTML={{ __html: formatted }}
      />
    </div>
  )
}
