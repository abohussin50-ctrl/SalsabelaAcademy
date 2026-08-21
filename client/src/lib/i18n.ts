import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "nav": {
        "home": "Home",
        "courses": "Courses",
        "about": "About Us",
        "contact": "Contact",
        "enroll": "Enroll Now"
      },
      "hero": {
        "title": "Master Arabic & the Holy Quran",
        "subtitle": "Personalized one-on-one classes for kids and adults worldwide.",
        "cta_primary": "Get Started",
        "cta_secondary": "View Courses"
      },
      "courses": {
        "title": "Our Courses",
        "explore_title": "Explore Our Courses",
        "explore_subtitle": "Comprehensive curriculum designed for all ages and proficiency levels.",
        "details": "Course Details",
        "enroll": "Enroll Now",
        "level": "Level",
        "duration": "Duration",
        "tuition": "Tuition",
        "class_type": "Class Details",
        "personal_class": "1-on-1 Personal",
        "what_learn": "What you'll learn",
        "back_to_courses": "Back to Courses",
        "free_trial": "Free Trial Lesson"
      },
      "about": {
        "title": "About Salsabela Academy",
        "subtitle": "Our mission is to make Quranic and Arabic education accessible to every Muslim, anywhere in the world — through structured, personalized online learning.",
        "mission_title": "Our Mission",
        "mission_desc_1": "We provide high-quality Arabic and Quranic education to Muslims worldwide, helping them connect with their faith and understand the language of the Holy Quran.",
        "mission_desc_2": "Every student receives personalized attention, tailored to their level, goals, and schedule — from young children to adult learners.",
        "expert_tutors": "Certified Instructors",
        "expert_tutors_desc": "Our instructors hold authenticated Ijazah certificates with a connected chain of transmission back to the Prophet ﷺ.",
        "quality_edu": "Quality Education",
        "quality_edu_desc": "Structured curricula ensuring steady progress and deep understanding of Tajweed rules and Arabic grammar.",
        "student_centered": "Student Centered",
        "student_centered_desc": "Personalized attention and flexible scheduling adapted to each student's lifestyle and learning pace.",
        "academy_name": "Salsabela Academy",
        "academy_tagline": "Quran & Arabic Education Online | Certified & Ijazah-Licensed",
        "academy_intro": "Salsabela Academy is a dedicated online institution for Quranic and Arabic education. Our certified instructors have been teaching students from over 30 countries for more than 8 years. We combine traditional Mujawwad recitation methods with modern, student-friendly techniques to ensure genuine progress for every learner.",
        "ijazah_title": "Ijazah & Chain of Transmission",
        "ijazah_desc": "An Ijazah is a formal certificate that authorizes a reciter to teach the Quran. It represents an unbroken oral chain stretching back to the Prophet Muhammad ﷺ.",
        "stats_students": "Students Enrolled",
        "stats_countries": "Countries",
        "stats_years": "Years of Experience",
        "stats_ijazah": "Ijazah Certified",
        "method_title": "Our Teaching Methodology",
        "method_1_title": "Assessment First",
        "method_1_desc": "Every student starts with a free evaluation to pinpoint their current level and set clear, achievable goals.",
        "method_2_title": "Structured Progression",
        "method_2_desc": "Lessons follow a structured path from Noorani Qaida to Tajweed mastery, adapted to each student's pace.",
        "method_3_title": "Active Correction",
        "method_3_desc": "Real-time audio feedback and written progress notes are provided after every session.",
        "method_4_title": "Flexible Scheduling",
        "method_4_desc": "Sessions fit each student's timezone and lifestyle — morning, afternoon, or evening, 7 days a week.",
      },
      "contact": {
        "title": "Get in Touch",
        "subtitle": "Have questions? We are here to help. Start your journey with a free trial or enroll directly.",
        "email_us": "Email",
        "call_us": "Phone / WhatsApp",
        "location": "Location",
        "tab_trial": "Free Trial",
        "tab_enroll": "Enroll Now",
        "trial_title": "Book Your Free Trial Lesson",
        "trial_subtitle": "Experience our teaching for free — no commitment required.",
        "enroll_title": "Enrollment Request",
        "enroll_subtitle": "Ready to start? Fill in your details and we will set up your subscription.",
        "plan_label": "Preferred Plan",
        "plan_basic": "Basic — $9/hour",
        "plan_standard": "Standard — $11/hour",
        "plan_premium": "Premium — $13/hour",
        "form_title": "Book Your Free Trial",
        "form_subtitle": "Fill out the form below and we'll contact you to schedule your first session.",
        "full_name": "Full Name",
        "email_addr": "Email Address",
        "phone_num": "Phone Number",
        "interest": "Interested Course",
        "message": "Message (Optional)",
        "message_placeholder": "Tell us about your goals or preferred schedule...",
        "submit": "Submit Inquiry",
        "submit_enroll": "Submit Enrollment",
        "submitting": "Submitting...",
        "privacy": "We respect your privacy. No spam, ever.",
        "success_title": "Request Received!",
        "success_msg": "We'll get back to you within 24 hours to confirm your session.",
        "timezone_label": "Your detected timezone"
      },
      "pricing": {
        "title": "Simple, Transparent Pricing",
        "subtitle": "Choose the plan that fits your schedule and budget. All plans include a free trial session.",
        "monthly": "Monthly",
        "per_month": "/hour",
        "most_popular": "Most Popular",
        "get_started": "Get Started",
        "free_trial_cta": "Start with a Free Trial",
        "faq_title": "Frequently Asked Questions",
        "includes": "What's included"
      },
      "footer": {
        "desc": "Empowering students worldwide to master Arabic and the Holy Quran through personalized 1-on-1 online education.",
        "quick_links": "Quick Links",
        "our_courses": "Our Courses",
        "pricing": "Pricing",
        "contact_us": "Contact",
        "rights": "All rights reserved."
      },
      "common": {
        "loading": "Loading...",
        "not_found": "Not Found",
        "back": "Back"
      }
    }
  },
  ar: {
    translation: {
      "nav": {
        "home": "الرئيسية",
        "courses": "الدورات",
        "about": "عن الأكاديمية",
        "contact": "اتصل بنا",
        "enroll": "سجل الآن"
      },
      "hero": {
        "title": "أتقن اللغة العربية والقرآن الكريم",
        "subtitle": "دروس فردية مخصصة للأطفال والكبار حول العالم.",
        "cta_primary": "ابدأ الآن",
        "cta_secondary": "عرض الدورات"
      },
      "courses": {
        "title": "دوراتنا",
        "explore_title": "استكشف دوراتنا",
        "explore_subtitle": "منهج شامل مصمم لجميع الأعمار ومستويات الكفاءة.",
        "details": "تفاصيل الدورة",
        "enroll": "سجل الآن",
        "level": "المستوى",
        "duration": "المدة",
        "tuition": "الرسوم",
        "class_type": "تفاصيل الحصة",
        "personal_class": "حصة شخصية 1 لـ 1",
        "what_learn": "ماذا ستتعلم",
        "back_to_courses": "العودة للدورات",
        "free_trial": "حصة تجريبية مجانية"
      },
      "about": {
        "title": "عن أكاديمية سلسبيلا",
        "subtitle": "رسالتنا جعل تعليم القرآن الكريم واللغة العربية في متناول كل مسلم في أي مكان في العالم — عبر تعليم منظم وشخصي عبر الإنترنت.",
        "mission_title": "رسالتنا",
        "mission_desc_1": "نوفر تعليماً عالي الجودة للغة العربية والقرآن للمسلمين في جميع أنحاء العالم، ونساعدهم على التواصل مع دينهم وفهم لغة القرآن الكريم.",
        "mission_desc_2": "كل طالب يحظى باهتمام شخصي مخصص لمستواه وأهدافه وجدوله — من الأطفال الصغار إلى الكبار.",
        "expert_tutors": "مدرسون معتمدون",
        "expert_tutors_desc": "مدرسونا حاملو إجازات موصولة السند بالتواتر إلى النبي ﷺ.",
        "quality_edu": "تعليم عالي الجودة",
        "quality_edu_desc": "مناهج منظمة تضمن التقدم المستمر والفهم العميق لأحكام التجويد والنحو العربي.",
        "student_centered": "تركيز على الطالب",
        "student_centered_desc": "اهتمام شخصي وجدولة مرنة مكيفة لنمط حياة كل طالب وإيقاع تعلمه.",
        "academy_name": "أكاديمية سلسبيلا",
        "academy_tagline": "تعليم القرآن والعربية عبر الإنترنت | معتمد بالإجازة",
        "academy_intro": "أكاديمية سلسبيلا مؤسسة تعليمية متخصصة في تعليم القرآن الكريم واللغة العربية عبر الإنترنت. مدرسونا المعتمدون يُدرّسون طلاباً من أكثر من 30 دولة منذ أكثر من 8 سنوات. نجمع بين أساليب التلاوة المجودة التقليدية والتقنيات الحديثة لضمان التقدم الحقيقي لكل طالب.",
        "ijazah_title": "الإجازة وسلسلة السند",
        "ijazah_desc": "الإجازة شهادة رسمية تُخوّل حاملها تعليم القرآن الكريم، وتمثل سلسلة شفهية متصلة تصل إلى النبي محمد ﷺ.",
        "stats_students": "طالب مسجل",
        "stats_countries": "دولة",
        "stats_years": "سنوات خبرة",
        "stats_ijazah": "معتمد بالإجازة",
        "method_title": "منهجيتنا في التدريس",
        "method_1_title": "التقييم أولاً",
        "method_1_desc": "كل طالب يبدأ بجلسة تقييم مجانية لتحديد مستواه الحالي ووضع أهداف واضحة وقابلة للتحقيق.",
        "method_2_title": "تقدم منظم",
        "method_2_desc": "الحصص تسير وفق مسار منظم من القاعدة النورانية إلى إتقان التجويد، مكيّف لإيقاع كل طالب.",
        "method_3_title": "تصحيح فوري",
        "method_3_desc": "تغذية صوتية راجعة في الوقت الفعلي وملاحظات مكتوبة بعد كل حصة.",
        "method_4_title": "جدول مرن",
        "method_4_desc": "الحصص تناسب المنطقة الزمنية لكل طالب — صباحاً أو ظهراً أو ليلاً، طوال أيام الأسبوع.",
      },
      "contact": {
        "title": "تواصل معنا",
        "subtitle": "لديك أسئلة؟ نحن هنا للمساعدة. ابدأ رحلتك بحصة تجريبية مجانية أو اشترك مباشرة.",
        "email_us": "البريد الإلكتروني",
        "call_us": "الهاتف / واتساب",
        "location": "الموقع",
        "tab_trial": "حصة مجانية",
        "tab_enroll": "اشترك الآن",
        "trial_title": "احجز حصتك التجريبية المجانية",
        "trial_subtitle": "جرّب أسلوب تدريسنا مجاناً — لا التزام مطلوب.",
        "enroll_title": "طلب الاشتراك",
        "enroll_subtitle": "مستعد للبدء؟ أدخل بياناتك وسنرتب اشتراكك.",
        "plan_label": "الباقة المفضلة",
        "plan_basic": "أساسية — 9$/ساعة",
        "plan_standard": "معيارية — 11$/ساعة",
        "plan_premium": "مميزة — 13$/ساعة",
        "form_title": "احجز حصتك التجريبية المجانية",
        "form_subtitle": "املأ النموذج أدناه وسنتصل بك لترتيب حصتك الأولى.",
        "full_name": "الاسم الكامل",
        "email_addr": "البريد الإلكتروني",
        "phone_num": "رقم الهاتف",
        "interest": "الدورة المهتم بها",
        "message": "الرسالة (اختياري)",
        "message_placeholder": "أخبرنا عن أهدافك أو جدولك المفضل...",
        "submit": "إرسال الطلب",
        "submit_enroll": "إرسال طلب الاشتراك",
        "submitting": "جاري الإرسال...",
        "privacy": "نحن نحترم خصوصيتك. لا رسائل مزعجة أبداً.",
        "success_title": "تم استلام طلبك!",
        "success_msg": "سنتواصل معك خلال 24 ساعة لتأكيد الحصة.",
        "timezone_label": "منطقتك الزمنية المكتشفة"
      },
      "pricing": {
        "title": "أسعار واضحة وبسيطة",
        "subtitle": "اختر الباقة التي تناسب جدولك وميزانيتك. جميع الباقات تشمل حصة تجريبية مجانية.",
        "monthly": "شهري",
        "per_month": "/ساعة",
        "most_popular": "الأكثر طلباً",
        "get_started": "ابدأ الآن",
        "free_trial_cta": "ابدأ بحصة مجانية",
        "faq_title": "الأسئلة الشائعة",
        "includes": "ما يشمله"
      },
      "footer": {
        "desc": "نمكّن الطلاب في جميع أنحاء العالم من إتقان اللغة العربية والقرآن الكريم من خلال التعليم الفردي عبر الإنترنت.",
        "quick_links": "روابط سريعة",
        "our_courses": "الدورات",
        "pricing": "الأسعار",
        "contact_us": "التواصل",
        "rights": "جميع الحقوق محفوظة."
      },
      "common": {
        "loading": "جاري التحميل...",
        "not_found": "غير موجود",
        "back": "رجوع"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['querystring', 'cookie', 'localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage', 'cookie'],
    },
  });

export default i18n;
