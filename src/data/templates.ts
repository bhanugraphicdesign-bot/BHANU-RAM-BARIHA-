import type { TemplateItem } from "../types/project.ts";

export interface SuggestionChip {
  id: string;
  labelEn: string;
  labelHi: string;
  prompt: string;
  iconKey: TemplateItem["iconKey"];
  gradient: string;
}

export const SUGGESTION_CHIPS: SuggestionChip[] = [
  {
    id: "restaurant",
    labelEn: "Restaurant website",
    labelHi: "रेस्टोरेंट वेबसाइट",
    prompt: "Restaurant website banana hai with menu, table booking aur location.",
    iconKey: "utensils",
    gradient: "from-orange-400 via-amber-500 to-rose-500",
  },
  {
    id: "dukaan",
    labelEn: "Online dukaan",
    labelHi: "ऑनलाइन दुकान",
    prompt: "Ek modern Online dukaan website banana hai with product catalog aur cart.",
    iconKey: "store",
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
  },
  {
    id: "portfolio",
    labelEn: "Portfolio",
    labelHi: "पोर्टफोलियो",
    prompt: "Create a clean personal portfolio website with projects, about, and contact form.",
    iconKey: "briefcase",
    gradient: "from-violet-400 via-purple-500 to-indigo-600",
  },
  {
    id: "coaching",
    labelEn: "Coaching institute app",
    labelHi: "कोचिंग इंस्टीट्यूट ऐप",
    prompt: "Coaching institute app banana hai with courses, batch timings, tests aur inquiry.",
    iconKey: "graduation",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
  },
  {
    id: "wedding",
    labelEn: "Wedding invite page",
    labelHi: "शादी का निमंत्रण पेज",
    prompt: "Ek sundar Indian wedding invite page banana hai with countdown, events schedule aur RSVP.",
    iconKey: "heart",
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
  },
];

export const TEMPLATE_CATALOG: TemplateItem[] = [
  {
    id: "tpl-restaurant",
    titleEn: "Spice Courtyard Restaurant",
    titleHi: "स्पाइस कोर्टयार्ड रेस्टोरेंट",
    subtitleEn: "Menu categories, chef specials, reservation form, and opening hours.",
    subtitleHi: "मेनू कैटेगरी, शेफ़ स्पेशल, टेबल बुकिंग फ़ॉर्म और टाइमिंग।",
    categoryEn: "Hospitality",
    categoryHi: "हॉस्पिटैलिटी",
    promptEn:
      "Build a modern Indian restaurant website called Spice Courtyard with an interactive filterable menu, table reservation form, customer reviews, and location section. Warm saffron and charcoal palette. Just build it.",
    promptHi:
      "Spice Courtyard नाम का एक मॉडर्न रेस्टोरेंट वेबसाइट बनाओ जिसमें फ़िल्टर होने वाला मेनू, टेबल बुकिंग फ़ॉर्म और रिव्यूज़ हों। सीधा बनाओ।",
    iconKey: "utensils",
    gradient: "from-orange-400 via-amber-500 to-rose-500",
  },
  {
    id: "tpl-dukaan",
    titleEn: "DesiCraft Online Dukaan",
    titleHi: "देसीक्राफ्ट ऑनलाइन दुकान",
    subtitleEn: "Handmade decor & apparel store with live cart drawer and order summary.",
    subtitleHi: "हैंडमेड डेकोर और कपड़ों की ऑनलाइन दुकान, लाइव कार्ट और ऑर्डर समरी के साथ।",
    categoryEn: "E-Commerce",
    categoryHi: "ई-कॉमर्स",
    promptEn:
      "Build an online dukaan website called DesiCraft selling handcrafted home decor and kurtas with category filters, add-to-cart drawer, quantity controls, and WhatsApp order checkout. Clean ivory and royal blue theme. Just build it.",
    promptHi:
      "DesiCraft नाम की एक ऑनलाइन दुकान बनाओ जिसमें प्रोडक्ट फ़िल्टर, कार्ट ड्रॉअर और ऑर्डर समरी हो। सीधा बनाओ।",
    iconKey: "store",
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
  },
  {
    id: "tpl-coaching",
    titleEn: "ShikshaPlus Coaching App",
    titleHi: "शिक्षाप्लस कोचिंग ऐप",
    subtitleEn: "Mobile PWA layout with bottom navigation, batch timetable, mock quiz, and admission form.",
    subtitleHi: "मोबाइल ऐप लेआउट, बॉटम नेविगेशन, बैच टाइमटेबल, क्विज़ और एडमिशन फ़ॉर्म।",
    categoryEn: "Education App",
    categoryHi: "एजुकेशन ऐप",
    promptEn:
      "Build a mobile-style PWA web app for ShikshaPlus Coaching Institute with bottom navigation tabs (Home, Courses, Quiz, Contact), interactive JEE/NEET batch schedule, a 3-question sample quiz, and demo class registration. Teal and crisp white theme. Just build it.",
    promptHi:
      "ShikshaPlus कोचिंग इंस्टीट्यूट का मोबाइल वेब ऐप बनाओ जिसमें बॉटम नेविगेशन, कोर्सेज़, बैच टाइमटेबल और डेमो क्लास फ़ॉर्म हो। सीधा बनाओ।",
    iconKey: "graduation",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
    isApp: true,
  },
  {
    id: "tpl-portfolio",
    titleEn: "Aarav Mehta Portfolio",
    titleHi: "आरव मेहता पोर्टफोलियो",
    subtitleEn: "Product designer showcase with case study modals, skills, and project inquiry.",
    subtitleHi: "प्रोडक्ट डिज़ाइनर पोर्टफोलियो, केस स्टडीज़ और कॉन्टैक्ट फ़ॉर्म के साथ।",
    categoryEn: "Personal Brand",
    categoryHi: "पर्सनल ब्रांड",
    promptEn:
      "Build a crisp personal portfolio website for UI/UX Designer Aarav Mehta featuring a hero intro, interactive project showcase with detail modals, services, testimonials, and a working contact form. Minimal slate and cobalt theme. Just build it.",
    promptHi:
      "UI/UX डिज़ाइनर आरव मेहता के लिए एक मॉडर्न पोर्टफोलियो वेबसाइट बनाओ जिसमें प्रोजेक्ट शोकेस और कॉन्टैक्ट फ़ॉर्म हो। सीधा बनाओ।",
    iconKey: "briefcase",
    gradient: "from-violet-400 via-purple-500 to-indigo-600",
  },
  {
    id: "tpl-wedding",
    titleEn: "Ananya & Kabir Wedding Invite",
    titleHi: "अनन्या और कबीर शादी निमंत्रण",
    subtitleEn: "Royal invitation page with live countdown, Haldi/Sangeet/Pheras schedule, and RSVP.",
    subtitleHi: "रॉयल शादी का निमंत्रण पेज, काउंटडाउन, हल्दी-संगीत-फेरे शेड्यूल और RSVP फ़ॉर्म।",
    categoryEn: "Celebration",
    categoryHi: "सेलिब्रेशन",
    promptEn:
      "Build an elegant Indian wedding invitation website for Ananya & Kabir in Jaipur with a live countdown timer, event cards for Haldi, Mehendi, Sangeet, and Wedding, venue directions, and an interactive RSVP form. Ivory, marigold gold, and maroon palette. Just build it.",
    promptHi:
      "अनन्या और कबीर की शादी के लिए एक खूबसूरत निमंत्रण पेज बनाओ जिसमें काउंटडाउन, हल्दी-संगीत-शादी शेड्यूल और RSVP फ़ॉर्म हो। सीधा बनाओ।",
    iconKey: "heart",
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
  },
  {
    id: "tpl-fitness",
    titleEn: "PulseFit Gym & Tracker App",
    titleHi: "पल्सफ़िट जिम और ट्रैकर ऐप",
    subtitleEn: "Mobile fitness studio app with workout checklist, class bookings, and membership plans.",
    subtitleHi: "मोबाइल फिटनेस ऐप, वर्कआउट चेकलिस्ट, क्लास बुकिंग और मेंबरशिप प्लान्स।",
    categoryEn: "Fitness App",
    categoryHi: "फिटनेस ऐप",
    promptEn:
      "Build a mobile-style PWA fitness studio app called PulseFit with bottom navigation (Workouts, Classes, Plans, Profile), an interactive daily workout checklist, class slot booking, and membership comparison. Crisp dark charcoal and electric blue accent. Just build it.",
    promptHi:
      "PulseFit जिम का मोबाइल वेब ऐप बनाओ जिसमें बॉटम नेविगेशन, डेली वर्कआउट चेकलिस्ट और मेंबरशिप प्लान हों। सीधा बनाओ।",
    iconKey: "dumbbell",
    gradient: "from-blue-500 via-indigo-500 to-slate-700",
    isApp: true,
  },
  {
    id: "tpl-cafe",
    titleEn: "Roast & Rain Artisanal Cafe",
    titleHi: "रोस्ट एंड रेन कैफ़े",
    subtitleEn: "Specialty coffee bar with seasonal drinks menu, pastry pre-order, and story.",
    subtitleHi: "स्पेशलिटी कॉफ़ी बार, सीज़नल ड्रिंक्स मेनू और प्री-ऑर्डर सेक्शन।",
    categoryEn: "Food & Beverage",
    categoryHi: "फ़ूड एंड बेवरेज",
    promptEn:
      "Build a cozy specialty coffee cafe website called Roast & Rain with an interactive hot/iced drinks menu, bakery add-ons, table pre-booking, and gallery. Warm espresso, oat milk, and sage green palette. Just build it.",
    promptHi:
      "Roast & Rain कैफ़े के लिए वेबसाइट बनाओ जिसमें कॉफ़ी मेनू, बेकरी आइटम्स और टेबल बुकिंग हो। सीधा बनाओ।",
    iconKey: "coffee",
    gradient: "from-amber-500 via-yellow-600 to-stone-700",
  },
  {
    id: "tpl-clinic",
    titleEn: "Arogya Care Dental & Clinic",
    titleHi: "आरोग्य केयर डेंटल और क्लिनिक",
    subtitleEn: "Trustworthy healthcare website with doctor profiles, treatments, and slot booking.",
    subtitleHi: "डॉक्टर प्रोफ़ाइल, ट्रीटमेंट लिस्ट और ऑनलाइन अपॉइंटमेंट बुकिंग वेबसाइट।",
    categoryEn: "Healthcare",
    categoryHi: "हेल्थकेयर",
    promptEn:
      "Build a clean medical and dental clinic website called Arogya Care with treatment cards, doctor profiles, patient FAQs, and an interactive appointment slot booking form. Calm sky blue and clean white palette. Just build it.",
    promptHi:
      "Arogya Care क्लिनिक के लिए एक साफ़-सुथरी वेबसाइट बनाओ जिसमें डॉक्टर प्रोफ़ाइल, सेवाएं और अपॉइंटमेंट बुकिंग फ़ॉर्म हो। सीधा बनाओ।",
    iconKey: "stethoscope",
    gradient: "from-cyan-400 via-sky-500 to-blue-600",
  },
];
