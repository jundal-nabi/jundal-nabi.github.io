import { useState } from 'react'
import { FaWhatsapp, FaTelegram, FaXTwitter, FaFacebook, FaLink, FaShareNodes } from 'react-icons/fa6'

const SITE = 'https://jundal-nabi.github.io/'

export default function ShareButtons({ id, title }) {
  const [message, setMessage] = useState('')
  const url = `${SITE}news/${id}/`
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)

  const targets = [
    ['WhatsApp', FaWhatsapp, `https://wa.me/?text=${t}%20${u}`],
    ['Telegram', FaTelegram, `https://t.me/share/url?url=${u}&text=${t}`],
    ['X', FaXTwitter, `https://x.com/intent/post?url=${u}&text=${t}`],
    ['Facebook', FaFacebook, `https://www.facebook.com/sharer/sharer.php?u=${u}`],
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied')
    } catch {
      setMessage(url)
    }
  }

  return (
    <div className="share">
      <strong>Share:</strong>
      {targets.map(([label, Icon, href]) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer"
          aria-label={`Share on ${label}`} title={label}>
          <Icon aria-hidden="true" />
        </a>
      ))}
      <button onClick={copy} aria-label="Copy link" title="Copy link"><FaLink aria-hidden="true" /></button>
      {navigator.share && (
        <button onClick={() => navigator.share({ title, url }).catch(() => {})} aria-label="More options" title="More options">
          <FaShareNodes aria-hidden="true" />
        </button>
      )}
      <span role="status">{message}</span>
    </div>
  )
}
