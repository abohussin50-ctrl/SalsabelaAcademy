import { useState, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { Play, Pause, Volume2, BookOpen, Mic } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const tracks = [
  {
    id: 1,
    titleEn: "Surah Al-Fatiha — Full Recitation",
    titleAr: "سورة الفاتحة — تلاوة كاملة",
    descEn: "The Opening — 7 verses. Essential for every Muslim to recite in prayer.",
    descAr: "أم الكتاب — 7 آيات. ركن أساسي في كل صلاة.",
    category: "tajweed",
    src: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3",
    duration: "0:51",
  },
  {
    id: 2,
    titleEn: "Surah Al-Ikhlas — Pure Monotheism",
    titleAr: "سورة الإخلاص — التوحيد الخالص",
    descEn: "Surah Al-Ikhlas — worth one third of the Quran in reward.",
    descAr: "سورة الإخلاص — تعدل ثلث القرآن الكريم.",
    category: "beginner",
    src: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/112.mp3",
    duration: "0:24",
  },
  {
    id: 3,
    titleEn: "Surah Al-Falaq — Seeking Refuge",
    titleAr: "سورة الفلق — الاستعاذة",
    descEn: "Protection from all evil. Recited daily in morning & evening adhkar.",
    descAr: "الاستعاذة من كل شر. تقرأ في الأذكار الصباحية والمسائية.",
    category: "beginner",
    src: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/113.mp3",
    duration: "0:20",
  },
  {
    id: 4,
    titleEn: "Surah An-Nas — Protection from Whispering",
    titleAr: "سورة الناس — الحماية من الوسواس",
    descEn: "The last chapter of the Quran. Recited for divine protection.",
    descAr: "آخر سورة في القرآن. تقرأ للحماية الإلهية.",
    category: "beginner",
    src: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/114.mp3",
    duration: "0:22",
  },
  {
    id: 5,
    titleEn: "Ayat Al-Kursi — The Throne Verse",
    titleAr: "آية الكرسي — أعظم آية في القرآن",
    descEn: "The greatest verse in the Quran. Recited for blessing and protection.",
    descAr: "أعظم آية في القرآن الكريم. تقرأ للبركة والحماية.",
    category: "tajweed",
    src: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/2.mp3",
    duration: "Variable",
  },
  {
    id: 6,
    titleEn: "Surah Al-Mulk — Sovereignty",
    titleAr: "سورة الملك — تبارك",
    descEn: "30 verses. Intercedes for its reciter on the Day of Judgement.",
    descAr: "30 آية. تشفع لصاحبها يوم القيامة.",
    category: "memorization",
    src: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/67.mp3",
    duration: "7:32",
  },
];

const categories = {
  all: { en: "All Tracks", ar: "الكل" },
  beginner: { en: "Beginner", ar: "مبتدئ" },
  tajweed: { en: "Tajweed Examples", ar: "أمثلة التجويد" },
  memorization: { en: "Memorization", ar: "حفظ" },
};

export default function AudioLibrary() {
  const { isRTL } = useLanguage();
  const [playing, setPlaying] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const audioRefs = useRef<Record<number, HTMLAudioElement>>({});

  const togglePlay = (id: number, src: string) => {
    if (playing === id) {
      audioRefs.current[id]?.pause();
      setPlaying(null);
    } else {
      if (playing !== null) {
        audioRefs.current[playing]?.pause();
      }
      if (!audioRefs.current[id]) {
        audioRefs.current[id] = new Audio(src);
        audioRefs.current[id].onended = () => setPlaying(null);
      }
      audioRefs.current[id].play();
      setPlaying(id);
    }
  };

  const filtered = filter === "all" ? tracks : tracks.filter(t => t.category === filter);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <section className="pt-32 pb-16 bg-gradient-to-br from-primary/10 via-white to-secondary/5 dark:from-primary/20 dark:via-slate-900 dark:to-secondary/10">
        <div className="container-wide text-center max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
              <Mic className="w-4 h-4" />
              <span>{isRTL ? "استمع وتعلم" : "Listen & Learn"}</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-display font-bold text-slate-900 dark:text-slate-100 mb-4">
              {isRTL ? "المكتبة الصوتية" : "Audio Library"}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
              {isRTL
                ? "استمع إلى تلاوات مرجعية لتحسين نطقك وتجويدك خارج أوقات الحصص."
                : "Listen to reference recitations to improve your pronunciation and Tajweed outside class time."}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-12">
        <div className="container-wide">
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {Object.entries(categories).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filter === key
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-primary hover:text-primary"
                }`}
              >
                {isRTL ? label.ar : label.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((track, i) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 flex items-center gap-4 transition-all hover:shadow-md hover:border-primary/20 ${
                  playing === track.id ? "border-primary/40 shadow-md shadow-primary/10" : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <button
                  onClick={() => togglePlay(track.id, track.src)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                    playing === track.id
                      ? "bg-primary text-white shadow-lg shadow-primary/30"
                      : "bg-primary/10 text-primary hover:bg-primary hover:text-white"
                  }`}
                >
                  {playing === track.id ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ms-0.5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-tight mb-1 truncate">
                    {isRTL ? track.titleAr : track.titleEn}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {isRTL ? track.descAr : track.descEn}
                  </p>
                  {playing === track.id && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <Volume2 className="w-3 h-3 text-primary" />
                      <div className="flex gap-0.5 items-end h-3">
                        {[1, 2, 3, 4, 5].map(b => (
                          <div
                            key={b}
                            className="w-0.5 bg-primary rounded-full animate-bounce"
                            style={{ height: `${(b % 3 + 1) * 4}px`, animationDelay: `${b * 0.1}s` }}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-primary font-medium">{isRTL ? "يعزف الآن" : "Now playing"}</span>
                    </div>
                  )}
                </div>

                <div className="text-xs text-slate-400 dark:text-slate-500 flex flex-col items-center gap-1 shrink-0">
                  <BookOpen className="w-4 h-4" />
                  <span>{track.duration}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-2xl text-center">
            <p className="text-slate-700 dark:text-slate-300 font-medium">
              {isRTL
                ? "تريد تسجيلات أكثر وتصحيح نطقك مع المعلم مباشرة؟"
                : "Want more recordings and live pronunciation correction with the teacher?"}
            </p>
            <a href="/contact?tab=trial" className="inline-block mt-3 bg-primary text-white px-6 py-2 rounded-xl font-semibold hover:bg-primary/90 transition-colors text-sm">
              {isRTL ? "احجز حصة مجانية" : "Book a Free Trial"}
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
