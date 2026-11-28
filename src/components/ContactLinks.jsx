import { FaEnvelope, FaPhone, FaLocationDot, FaTelegram, FaXTwitter, FaFacebook, FaWhatsapp } from 'react-icons/fa6'

const types = {
  email: { Icon: FaEnvelope, label: 'Email', href: (v) => `mailto:${v}` },
  phone: { Icon: FaPhone, label: 'Phone', href: (v) => `tel:${v}` },
  address: { Icon: FaLocationDot, label: 'Address' },
  Telegram: { Icon: FaTelegram, label: 'Telegram', href: (v) => v },
  X: { Icon: FaXTwitter, label: 'X', href: (v) => v },
  Facebook: { Icon: FaFacebook, label: 'Facebook', href: (v) => v },
  WhatsApp: { Icon: FaWhatsapp, label: 'WhatsApp Channel', href: (v) => v },
}

export default function ContactLinks({ contact = {}, iconsOnly = false }) {
  const items = Object.entries(types).filter(([key]) => contact[key])

  return (
    <ul className={iconsOnly ? 'contacts icons-only' : 'contacts'}>
      {items.map(([key, { Icon, label, href }]) => {
        if (iconsOnly && !href) return null
        const value = contact[key]
        const url = href?.(value)
        const external = url?.startsWith('http')
        const inner = (
          <>
            <Icon className="icon" aria-hidden="true" />
            {!iconsOnly && <span>{url && !external ? value : external ? label : value}</span>}
          </>
        )

        return (
          <li key={key}>
            {url ? (
              <a href={url} aria-label={label} title={label}
                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
                {inner}
              </a>
            ) : (
              <div>{inner}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}