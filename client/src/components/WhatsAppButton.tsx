import { MessageCircle } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const number = "201152741590";

export function WhatsAppButton() {
  const { isRTL } = useLanguage();
  const message = isRTL ? "السلام عليكم، أريد الاستفسار عن أكاديمية سلسبيلا" : "Hello, I would like to ask about Salsabela Academy";
  return <a className={`whatsapp-button ${isRTL ? "whatsapp-button--left" : ""}`} href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" aria-label={isRTL ? "تواصل عبر واتساب" : "Contact us on WhatsApp"}><span>{isRTL ? "واتساب" : "WhatsApp"}</span><MessageCircle /></a>;
}
