import { MessageCircle } from 'lucide-react';

const number = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '');

export function WhatsAppButton() {
  if (!number) return null;
  return (
    <a className="whatsapp-button" href={`https://wa.me/${number}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
      <MessageCircle size={19} />
      <span>Let&apos;s talk</span>
    </a>
  );
}
