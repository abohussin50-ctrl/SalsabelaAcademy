import { useEffect, useRef, useState } from "react";
import { BookOpen, MessageCircle, Send, X } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

type ChatMessage = { from: "academy" | "visitor"; text: string };

const prompts = {
  en: ["Which pathway should I choose?", "How does the free assessment work?", "How is tuition calculated?"],
  ar: ["كيف أختار المسار المناسب؟", "كيف يعمل التقييم المجاني؟", "كيف تُحسب الرسوم؟"],
};

export function AIChatbot() {
  const { isRTL } = useLanguage();
  const language = isRTL ? "ar" : "en";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !messages.length) setMessages([{ from: "academy", text: isRTL ? "السلام عليكم. يمكنني الإجابة عن برامج الأكاديمية والتقييم والرسوم والتسجيل." : "Assalamu alaikum. I can answer questions about programmes, assessment, tuition and enrolment." }]);
  }, [open, isRTL]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    setMessages(current => [...current, { from: "visitor", text: clean }]); setInput(""); setBusy(true);
    try {
      const response = await fetch("/api/chat", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ message:clean, language }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unavailable");
      setMessages(current => [...current, { from:"academy", text:body.reply }]);
    } catch {
      setMessages(current => [...current, { from:"academy", text:isRTL ? "تعذر الرد الآن. يمكنك إرسال طلب من صفحة التواصل وسنجيبك مباشرة." : "I cannot reply right now. Send a request through the contact page and the academy will answer directly." }]);
    } finally { setBusy(false); }
  }

  return <>
    {open && <section className={`admissions-chat ${isRTL ? "admissions-chat--rtl" : ""}`} aria-label={isRTL ? "مساعد القبول" : "Admissions assistant"}>
      <header><div className="admissions-chat__seal"><BookOpen /></div><div><span>{isRTL ? "مكتب القبول" : "Admissions desk"}</span><strong>{isRTL ? "مساعد معلومات الأكاديمية" : "Academy information assistant"}</strong></div><button onClick={() => setOpen(false)} aria-label={isRTL ? "إغلاق" : "Close"}><X /></button></header>
      <div className="admissions-chat__messages" aria-live="polite">{messages.map((message,index) => <p className={message.from} key={`${index}-${message.text.slice(0,12)}`}>{message.text}</p>)}{busy && <p className="academy typing"><i /><i /><i /></p>}<div ref={endRef} /></div>
      {messages.length === 1 && <div className="admissions-chat__prompts">{prompts[language].map(prompt => <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>)}</div>}
      <footer><input value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter") send(input); }} placeholder={isRTL ? "اكتب سؤالك…" : "Write your question…"} maxLength={1200} disabled={busy} /><button onClick={() => send(input)} disabled={busy || !input.trim()} aria-label={isRTL ? "إرسال" : "Send"}><Send /></button></footer>
    </section>}
    <button className={`admissions-chat-toggle ${isRTL ? "admissions-chat-toggle--right" : ""}`} onClick={() => setOpen(current => !current)} aria-label={isRTL ? "فتح مساعد القبول" : "Open admissions assistant"}>{open ? <X /> : <MessageCircle />}<span>{isRTL ? "اسأل القبول" : "Ask admissions"}</span></button>
  </>;
}
