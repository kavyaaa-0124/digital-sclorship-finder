import type { LanguageCode } from '../types/scholarship.ts';

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
];

export interface TranslationStrings {
  brand: string;
  navHome: string;
  navScholarships: string;
  navFamilyCheck: string;
  navDocuments: string;
  navAbout: string;
  navDashboard: string;
  navProfile: string;
  signIn: string;
  register: string;
  logout: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  statsVerified: string;
  statsCategories: string;
  statsLanguages: string;
  eligibleTitle: string;
  potentiallyTitle: string;
  notEligibleTitle: string;
  searchPlaceholder: string;
  allCategories: string;
  allStates: string;
  allLevels: string;
  save: string;
  saved: string;
  viewDetails: string;
  officialPortal: string;
  documentsTitle: string;
  downloadPdf: string;
  mandatory: string;
  optional: string;
  familyCheckTitle: string;
  familyCheckSubtitle: string;
  runCheck: string;
  consentLabel: string;
  chatbotTitle: string;
  chatbotPlaceholder: string;
  clearChat: string;
  welcomeBack: string;
  profileCompletion: string;
  upcomingDeadlines: string;
  savedScholarships: string;
  notifications: string;
  markAllRead: string;
  saveProfile: string;
  lightMode: string;
  darkMode: string;
}

const en: TranslationStrings = {
  brand: 'ScholarPath India',
  navHome: 'Home',
  navScholarships: 'Scholarships',
  navFamilyCheck: 'Family Check',
  navDocuments: 'Documents',
  navAbout: 'About',
  navDashboard: 'Dashboard',
  navProfile: 'Profile',
  signIn: 'Sign In',
  register: 'Create Account',
  logout: 'Sign Out',
  heroTitle: 'Find Verified Indian Scholarships Built Around Your Profile',
  heroSubtitle:
    'Match with Central, State, AICTE, and trusted private scholarships using your marks, income, category, and course—with official portal links, document checklists, and multilingual guidance.',
  heroPrimaryCta: 'Explore Scholarships',
  heroSecondaryCta: 'Open Dashboard',
  statsVerified: 'Verified Schemes',
  statsCategories: 'Funding Categories',
  statsLanguages: 'Indian Languages',
  eligibleTitle: 'Eligible Scholarships',
  potentiallyTitle: 'Potentially Eligible',
  notEligibleTitle: 'Not Eligible (With Reasons)',
  searchPlaceholder: 'Search by scholarship name, provider, or course...',
  allCategories: 'All Categories',
  allStates: 'All States',
  allLevels: 'All Levels',
  save: 'Save',
  saved: 'Saved',
  viewDetails: 'View Details',
  officialPortal: 'Official Portal',
  documentsTitle: 'Scholarship Document Checklist',
  downloadPdf: 'Download PDF Checklist',
  mandatory: 'Mandatory',
  optional: 'Optional',
  familyCheckTitle: 'Family Scholarship Claim Checker',
  familyCheckSubtitle:
    'Review official multiple-beneficiary and sibling rules before applying. We never collect Aadhaar OTPs or government passwords.',
  runCheck: 'Check Family Eligibility Rules',
  consentLabel:
    'I consent to checking this self-reported family summary against public scholarship policy rules only.',
  chatbotTitle: 'Scholarship AI Assistant',
  chatbotPlaceholder: 'Ask about eligibility, certificates, deadlines, or family rules...',
  clearChat: 'Clear Chat',
  welcomeBack: 'Welcome back',
  profileCompletion: 'Profile Completion',
  upcomingDeadlines: 'Upcoming Cycles',
  savedScholarships: 'Saved Schemes',
  notifications: 'Notifications',
  markAllRead: 'Mark all read',
  saveProfile: 'Save Profile',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en,
  ta: {
    ...en,
    navHome: 'முகப்பு',
    navScholarships: 'உதவித்தொகைகள்',
    navFamilyCheck: 'குடும்ப சரிபார்ப்பு',
    navDocuments: 'ஆவணங்கள்',
    navAbout: 'பற்றி',
    navDashboard: 'டாஷ்போர்டு',
    navProfile: 'சுயவிவரம்',
    signIn: 'உள்நுழைக',
    register: 'கணக்கு உருவாக்கு',
    logout: 'வெளியேறு',
    heroTitle: 'உங்கள் தகுதிக்கு ஏற்ற இந்திய உதவித்தொகைகளைக் கண்டறியுங்கள்',
    heroSubtitle:
      'உங்கள் மதிப்பெண்கள், குடும்ப வருமானம், பிரிவு மற்றும் படிப்பின் அடிப்படையில் மத்திய, மாநில மற்றும் தனியார் உதவித்தொகைகளை அதிகாரப்பூர்வ இணைப்புகளுடன் கண்டறியுங்கள்.',
    heroPrimaryCta: 'உதவித்தொகைகளைத் தேடு',
    heroSecondaryCta: 'டாஷ்போர்டு திற',
    statsVerified: 'சரிபார்க்கப்பட்ட திட்டங்கள்',
    statsCategories: 'நிதிப் பிரிவுகள்',
    statsLanguages: 'இந்திய மொழிகள்',
    eligibleTitle: 'தகுதியான உதவித்தொகைகள்',
    potentiallyTitle: 'தகுதிபெற வாய்ப்புள்ளவை',
    notEligibleTitle: 'தகுதியற்றவை (காரணங்களுடன்)',
    searchPlaceholder: 'உதவித்தொகை பெயர் அல்லது வழங்குநர் மூலம் தேடவும்...',
    allCategories: 'அனைத்து பிரிவுகளும்',
    allStates: 'அனைத்து மாநிலங்களும்',
    allLevels: 'அனைத்து நிலைகளும்',
    save: 'சேமி',
    saved: 'சேமிக்கப்பட்டது',
    viewDetails: 'விவரம் காண்க',
    officialPortal: 'அதிகாரப்பூர்வ தளம்',
    documentsTitle: 'தேவையான ஆவணப் பட்டியல்',
    downloadPdf: 'PDF பட்டியல் பதிவிறக்கு',
    mandatory: 'கட்டாயம்',
    optional: 'விருப்பத்திற்குரியது',
    familyCheckTitle: 'குடும்ப உதவித்தொகை உரிமை சரிபார்ப்பான்',
    familyCheckSubtitle:
      'விண்ணப்பிக்கும் முன் உடன்பிறப்புகள் மற்றும் குடும்ப விதிமுறைகளைச் சரிபார்க்கவும். ஆதார் OTP அல்லது கடவுச்சொற்களை நாங்கள் ஒருபோதும் கேட்பதில்லை.',
    runCheck: 'விதிமுறைகளைச் சரிபார்க்கவும்',
    consentLabel:
      'இந்தத் தகவலை பொதுவான உதவித்தொகை விதிகளுடன் ஒப்பிட நான் சம்மதிக்கிறேன்.',
    chatbotTitle: 'உதவித்தொகை AI உதவியாளர்',
    chatbotPlaceholder: 'தகுதி, சான்றிதழ்கள், கடைசித் தேதி குறித்து கேளுங்கள்...',
    clearChat: 'அரட்டையை அழி',
    welcomeBack: 'மீண்டும் வருக',
    profileCompletion: 'சுயவிவர நிறைவு',
    upcomingDeadlines: 'வரவிருக்கும் சுழற்சிகள்',
    savedScholarships: 'சேமித்த திட்டங்கள்',
    notifications: 'அறிவிப்புகள்',
    markAllRead: 'அனைத்தையும் படித்ததாகக் குறி',
    saveProfile: 'சுயவிவரத்தைச் சேமி',
    lightMode: 'ஒளி பயன்முறை',
    darkMode: 'இருள் பயன்முறை',
  },
  hi: {
    ...en,
    navHome: 'होम',
    navScholarships: 'छात्रवृत्ति',
    navFamilyCheck: 'परिवार जांच',
    navDocuments: 'दस्तावेज़',
    navAbout: 'परिचय',
    navDashboard: 'डैशबोर्ड',
    navProfile: 'प्रोफ़ाइल',
    signIn: 'साइन इन',
    register: 'खाता बनाएं',
    logout: 'साइन आउट',
    heroTitle: 'अपनी प्रोफ़ाइल के अनुसार सत्यापित भारतीय छात्रवृत्ति खोजें',
    heroSubtitle:
      'अंक, पारिवारिक आय, श्रेणी और पाठ्यक्रम के आधार पर केंद्र, राज्य, AICTE और निजी छात्रवृत्तियों से मिलान करें।',
    heroPrimaryCta: 'छात्रवृत्ति खोजें',
    heroSecondaryCta: 'डैशबोर्ड खोलें',
    statsVerified: 'सत्यापित योजनाएं',
    statsCategories: 'श्रेणियां',
    statsLanguages: 'भारतीय भाषाएं',
    eligibleTitle: 'पात्र छात्रवृत्तियां',
    potentiallyTitle: 'संभावित रूप से पात्र',
    notEligibleTitle: 'अपात्र (कारण सहित)',
    searchPlaceholder: 'छात्रवृत्ति नाम या संस्थान खोजें...',
    allCategories: 'सभी श्रेणियां',
    allStates: 'सभी राज्य',
    allLevels: 'सभी स्तर',
    save: 'सहेजें',
    saved: 'सहेजा गया',
    viewDetails: 'विवरण देखें',
    officialPortal: 'आधिकारिक पोर्टल',
    documentsTitle: 'छात्रवृत्ति दस्तावेज़ सूची',
    downloadPdf: 'PDF सूची डाउनलोड करें',
    mandatory: 'अनिवार्य',
    optional: 'वैकल्पिक',
    familyCheckTitle: 'पारिवारिक छात्रवृत्ति दावा जांचकर्ता',
    familyCheckSubtitle:
      'आवेदन से पहले आधिकारिक एक-परिवार नियम जांचें। हम कभी भी आधार OTP या पासवर्ड नहीं मांगते।',
    runCheck: 'पारिवारिक नियम जांचें',
    consentLabel:
      'मैं केवल सार्वजनिक छात्रवृत्ति नीति नियमों के विरुद्ध इस जानकारी की जांच के लिए सहमति देता/देती हूं।',
    chatbotTitle: 'छात्रवृत्ति AI सहायक',
    chatbotPlaceholder: 'पात्रता, प्रमाणपत्र या समय सीमा के बारे में पूछें...',
    clearChat: 'चैट साफ़ करें',
    welcomeBack: 'वापसी पर स्वागत है',
    profileCompletion: 'प्रोफ़ाइल पूर्णता',
    upcomingDeadlines: 'आगामी चक्र',
    savedScholarships: 'सहेजी गई योजनाएं',
    notifications: 'सूचनाएं',
    markAllRead: 'सभी पठित करें',
    saveProfile: 'प्रोफ़ाइल सहेजें',
    lightMode: 'लाइट मोड',
    darkMode: 'डार्क मोड',
  },
  te: {
    ...en,
    navHome: 'హోమ్',
    navScholarships: 'స్కాలర్‌షిప్‌లు',
    navFamilyCheck: 'కుటుంబ తనిఖీ',
    navDocuments: 'పత్రాలు',
    navAbout: 'మా గురించి',
    navDashboard: 'డ్యాష్‌బోర్డ్',
    navProfile: 'ప్రొఫైల్',
    signIn: 'సైన్ ఇన్',
    register: 'ఖాతా సృష్టించు',
    logout: 'సైన్ అవుట్',
    heroTitle: 'మీ ప్రొఫైల్‌కు సరిపోయే ధృవీకరించిన భారత స్కాలర్‌షిప్‌లను కనుగొనండి',
    heroSubtitle:
      'మార్కులు, ఆదాయం, వర్గం మరియు కోర్సు ఆధారంగా కేంద్ర, రాష్ట్ర మరియు ప్రైవేట్ స్కాలర్‌షిప్‌లను సులభంగా తెలుసుకోండి.',
    heroPrimaryCta: 'స్కాలర్‌షిప్‌లు చూడండి',
    heroSecondaryCta: 'డ్యాష్‌బోర్డ్ తెరవండి',
    eligibleTitle: 'అర్హత గల స్కాలర్‌షిప్‌లు',
    potentiallyTitle: 'అర్హత అవకాశం ఉన్నవి',
    notEligibleTitle: 'అర్హత లేనివి (కారణాలతో)',
    searchPlaceholder: 'స్కాలర్‌షిప్ పేరు లేదా సంస్థ ద్వారా శోధించండి...',
    documentsTitle: 'పత్రాల జాబితా',
    downloadPdf: 'PDF జాబితా డౌన్‌లోడ్',
    mandatory: 'తప్పనిసరి',
    optional: 'ఐచ్ఛికం',
    familyCheckTitle: 'కుటుంబ స్కాలర్‌షిప్ క్లెయిమ్ చెకర్',
    chatbotTitle: 'స్కాలర్‌షిప్ AI సహాయకుడు',
    chatbotPlaceholder: 'అర్హత, సర్టిఫికెట్ల గురించి అడగండి...',
    clearChat: 'చాట్ క్లియర్',
    welcomeBack: 'తిరిగి స్వాగతం',
    saveProfile: 'ప్రొఫైల్ సేవ్ చేయండి',
  },
  ml: {
    ...en,
    navHome: 'ഹോം',
    navScholarships: 'സ്കോളർഷിപ്പുകൾ',
    navFamilyCheck: 'കുടുംബ പരിശോധന',
    navDocuments: 'രേഖകൾ',
    navAbout: 'വിവരങ്ങൾ',
    navDashboard: 'ഡാഷ്‌ബോർഡ്',
    navProfile: 'പ്രൊഫൈൽ',
    signIn: 'സൈൻ ഇൻ',
    register: 'അക്കൗണ്ട് തുടങ്ങുക',
    logout: 'സൈൻ ഔട്ട്',
    heroTitle: 'നിങ്ങളുടെ പ്രൊഫൈലിന് അനുയോജ്യമായ ഇന്ത്യൻ സ്കോളർഷിപ്പുകൾ കണ്ടെത്തൂ',
    heroSubtitle:
      'മാർക്കുകൾ, കുടുംബ വരുമാനം, വിഭാഗം, കോഴ്സ് എന്നിവ അടിസ്ഥാനമാക്കി സർക്കാർ, സ്വകാര്യ സ്കോളർഷിപ്പുകൾ അറിയൂ.',
    heroPrimaryCta: 'സ്കോളർഷിപ്പുകൾ കാണുക',
    heroSecondaryCta: 'ഡാഷ്‌ബോർഡ് തുറക്കുക',
    eligibleTitle: 'അർഹമായ സ്കോളർഷിപ്പുകൾ',
    potentiallyTitle: 'സാധ്യതയുള്ളവ',
    notEligibleTitle: 'അർഹമല്ലാത്തവ (കാരണങ്ങൾ)',
    searchPlaceholder: 'സ്കോളർഷിപ്പ് പേര് തിരയുക...',
    documentsTitle: 'ആവശ്യമായ രേഖകളുടെ പട്ടിക',
    downloadPdf: 'PDF ഡൗൺലോഡ്',
    mandatory: 'നിർബന്ധം',
    optional: 'ഐച്ഛികം',
    familyCheckTitle: 'കുടുംബ സ്കോളർഷിപ്പ് പരിശോധന',
    chatbotTitle: 'സ്കോളർഷിപ്പ് AI അസിസ്റ്റന്റ്',
    chatbotPlaceholder: 'അർഹതയെക്കുറിച്ചും രേഖകളെക്കുറിച്ചും ചോദിക്കൂ...',
    clearChat: 'ചാറ്റ് മായ്ക്കുക',
    welcomeBack: 'സ്വാഗതം',
    saveProfile: 'പ്രൊഫൈൽ സേവ് ചെയ്യുക',
  },
  kn: {
    ...en,
    navHome: 'ಮುಖಪುಟ',
    navScholarships: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    navFamilyCheck: 'ಕುಟುಂಬ ಪರಿಶೀಲನೆ',
    navDocuments: 'ದಾಖಲೆಗಳು',
    navAbout: 'ಬಗ್ಗೆ',
    navDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    navProfile: 'ಪ್ರೊಫೈಲ್',
    signIn: 'ಸೈನ್ ಇನ್',
    register: 'ಖಾತೆ ರಚಿಸಿ',
    logout: 'ಸೈನ್ ಔಟ್',
    heroTitle: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಭಾರತೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಹುಡುಕಿ',
    heroSubtitle:
      'ಅಂಕಗಳು, ಕುಟುಂಬದ ಆದಾಯ, ವರ್ಗ ಮತ್ತು ಕೋರ್ಸ್ ಆಧಾರದ ಮೇಲೆ ಕೇಂದ್ರ, ರಾಜ್ಯ ಮತ್ತು ಖಾಸಗಿ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಪಡೆಯಿರಿ.',
    heroPrimaryCta: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಹುಡುಕಿ',
    heroSecondaryCta: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯಿರಿ',
    eligibleTitle: 'ಅರ್ಹ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    potentiallyTitle: 'ಸಂಭಾವ್ಯ ಅರ್ಹತೆ',
    notEligibleTitle: 'ಅರ್ಹವಲ್ಲದವು (ಕಾರಣಗಳೊಂದಿಗೆ)',
    searchPlaceholder: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಹೆಸರು ಹುಡುಕಿ...',
    documentsTitle: 'ದಾಖಲೆಗಳ ಪಟ್ಟಿ',
    downloadPdf: 'PDF ಡೌನ್‌ಲೋಡ್',
    mandatory: 'ಕಡ್ಡಾಯ',
    optional: 'ಐಚ್ಛಿಕ',
    familyCheckTitle: 'ಕುಟುಂಬ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪರಿಶೀಲಕ',
    chatbotTitle: 'ವಿದ್ಯಾರ್ಥಿವೇತನ AI ಸಹಾಯಕ',
    chatbotPlaceholder: 'ಅರ್ಹತೆ, ಪ್ರಮಾಣಪತ್ರಗಳ ಬಗ್ಗೆ ಕೇಳಿ...',
    clearChat: 'ಚಾಟ್ ಅಳಿಸಿ',
    welcomeBack: 'ಮತ್ತೆ ಸ್ವಾಗತ',
    saveProfile: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ',
  },
};
