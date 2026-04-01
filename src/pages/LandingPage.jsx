import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import styles from './LandingPage.module.css'

/* ─── Language data ─────────────────────────────────────────── */
const LANGUAGES = [
  { code: 'en', native: 'English', label: 'English' },
  { code: 'hi', native: 'हिन्दी', label: 'Hindi' },
  { code: 'mr', native: 'मराठी', label: 'Marathi' },
  { code: 'ta', native: 'தமிழ்', label: 'Tamil' },
  { code: 'bn', native: 'বাংলা', label: 'Bengali' },
  { code: 'te', native: 'తెలుగు', label: 'Telugu' },
  { code: 'gu', native: 'ગુજરાતી', label: 'Gujarati' },
  { code: 'kn', native: 'ಕನ್ನಡ', label: 'Kannada' },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', label: 'Punjabi' },
  { code: 'or', native: 'ଓଡ଼ିଆ', label: 'Odia' },
]

const TRANS = {
  en: {
    title: 'PragatiDrishti',
    subtitle: 'Public Fund Transparency',
    signIn: 'Sign In', register: 'Register Now',

    hero1: 'Building a Transparent & Modern India',
    hero2: 'The official portal for monitoring public infrastructure, driven by AI cost-verification, robust blind-bidding, and direct citizen feedback.',

    citizenPortal: 'Citizen Portal →',
    contractorReg: 'Contractor Registration',

    // ✅ UPDATED NAV ITEMS
    home: 'Home',
    about: 'About',
    live_projects: 'Live Projects',
    features: 'Features',
    contact: 'Contact Us',

    // ❌ OLD (optional keep/remove)
    tenders: 'Active Tenders',
    citizens: 'Citizen Connect',
    circulars: 'Circulars & Orders',

    nav_pragati: 'PragatiMeter',
    nav_civic: 'Civic Hero',

    live_badge: 'Live · India · FY 2025–26',
    live_card: 'Live Dashboard Overview',

    projects: 'Projects',
    funds: 'Funds Verified',
    citizens_count: 'Citizens',
    ai_flagged: 'AI Flagged',

    ai_alert: 'AI Alert',
    monitored: 'Monitored Projects',
    funds_verified: 'Funds Verified by AI',
    citizens_engaged: 'Citizens Engaged',

    map_title: 'Live Project Geography',
    map_sub: 'Visualizing infrastructure projects operating across India in real-time.',

    services_title: 'Key Initiatives & Services',

    s1_title: 'E-Tendering & Blind Bids',
    s1_desc: 'Fair, competitive, and encrypted bidding ecosystem for empaneled contractors.',
    s1_link: 'View Tenders →',

    s2_title: 'AI Grievance Redressal',
    s2_desc: 'Lodge complaints via Pragati AI chatbot.',
    s2_link: 'Lodge Complaint →',

    s3_title: 'Civic Verification',
    s3_desc: 'Submit surveys and rate projects.',
    s3_link: 'Participate →',

    gov_of_india: 'Government of India',
    ministry: 'Ministry of Urban Infrastructure & Development',

    skip: 'Skip to Main Content',

    footer_desc: 'Designed under Digital India Initiative.',

    imp_links: 'Important Links',
    platform: 'Platform',
    help: 'Help & Support',

    pmo: "Prime Minister's Office",
    digital_india: 'Digital India',
    mygov: 'MyGov Portal',
    nic: 'National Informatics Centre',

    public_dash: 'Public Dashboard',
    fund_flow: 'Fund Flow Tracker',
    scheme_analytics: 'Scheme Analytics',
    ai_alert_centre: 'AI Alert Centre',
    project_map: 'Project Map',

    contact_nodal: 'Contact Nodal Officers',
    toll_free: 'Toll Free: 1800-11-XXXX',

    web_info: 'Web Information Manager',
    terms: 'Terms & Conditions',

    copyright: 'Copyright © 2026 PragatiDrishti Platform.',
    copyright2: 'Maintained by National Development Council.',

    dark_mode: 'Dark Mode',
    light_mode: 'Light Mode',
  },
  hi: {
    title: 'प्रगतिदृष्टि', subtitle: 'सक्रिय शासन और समय पर कार्यान्वयन',
    signIn: 'साइन इन', register: 'अभी पंजीकरण करें',
    hero1: 'पारदर्शी और आधुनिक भारत का निर्माण',
    hero2: 'सार्वजनिक बुनियादी ढांचे की निगरानी के लिए आधिकारिक पोर्टल, AI लागत-सत्यापन और प्रत्यक्ष नागरिक प्रतिक्रिया द्वारा संचालित।',
    citizenPortal: 'नागरिक पोर्टल →', contractorReg: 'ठेकेदार पंजीकरण',
    home: 'होम', about: 'प्रगति के बारे में', tenders: 'सक्रिय निविदाएं',
    citizens: 'नागरिक जुड़ाव', circulars: 'परिपत्र और आदेश',
    nav_pragati: 'प्रगतिमीटर', nav_civic: 'सिविक हीरो',
    live_badge: 'लाइव · भारत · वित्त वर्ष 2025–26',
    live_card: 'लाइव डैशबोर्ड अवलोकन',
    projects: 'परियोजनाएं', funds: 'सत्यापित निधि', citizens_count: 'नागरिक', ai_flagged: 'AI चिह्नित',
    ai_alert: 'AI अलर्ट',
    monitored: 'निगरानी परियोजनाएं', funds_verified: 'AI द्वारा सत्यापित निधि', citizens_engaged: 'नागरिक जुड़ाव',
    map_title: 'लाइव परियोजना भूगोल',
    map_sub: 'भारत में रियल-टाइम में संचालित बुनियादी ढांचा परियोजनाओं की कल्पना करना।',
    services_title: 'प्रमुख पहल और सेवाएं',
    s1_title: 'ई-टेंडरिंग और ब्लाइंड बिड्स', s1_desc: 'पंजीकृत ठेकेदारों के लिए उचित, प्रतिस्पर्धी और एन्क्रिप्टेड बोली पारिस्थितिकी तंत्र।', s1_link: 'निविदाएं देखें →',
    s2_title: 'AI शिकायत निवारण', s2_desc: 'प्रगति AI चैटबॉट के माध्यम से सीधे नोडल अधिकारियों को शिकायतें दर्ज करें।', s2_link: 'शिकायत दर्ज करें →',
    s3_title: 'नागरिक सत्यापन', s3_desc: 'जमीनी स्तर पर मूल्य सर्वेक्षण जमा करके और पूर्ण परियोजना की गुणवत्ता को रेट करके राष्ट्र-निर्माण में योगदान दें।', s3_link: 'भाग लें →',
    gov_of_india: 'भारत सरकार', ministry: 'शहरी बुनियादी ढांचे और विकास मंत्रालय',
    skip: 'मुख्य सामग्री पर जाएं',
    footer_desc: 'शासन पारदर्शिता में सुधार के लिए डिजिटल इंडिया पहल के तहत डिज़ाइन और विकसित।',
    imp_links: 'महत्वपूर्ण लिंक', platform: 'प्लेटफॉर्म', help: 'सहायता और समर्थन',
    pmo: 'प्रधानमंत्री कार्यालय', digital_india: 'डिजिटल इंडिया', mygov: 'माईगव पोर्टल', nic: 'राष्ट्रीय सूचना विज्ञान केंद्र',
    public_dash: 'सार्वजनिक डैशबोर्ड', fund_flow: 'फंड फ्लो ट्रैकर', scheme_analytics: 'योजना विश्लेषण', ai_alert_centre: 'AI अलर्ट केंद्र', project_map: 'परियोजना मानचित्र',
    contact_nodal: 'नोडल अधिकारियों से संपर्क करें', toll_free: 'टोल फ्री: 1800-11-XXXX', web_info: 'वेब सूचना प्रबंधक', terms: 'नियम और शर्तें',
    copyright: 'कॉपीराइट © 2026 प्रगतिदृष्टि प्लेटफॉर्म। सर्वाधिकार सुरक्षित।',
    copyright2: 'राष्ट्रीय विकास परिषद द्वारा डिजाइन, होस्ट और रखरखाव।',
    dark_mode: 'डार्क मोड', light_mode: 'लाइट मोड',
  },
  mr: {
    title: 'प्रगतीदृष्टि', subtitle: 'सक्रिय प्रशासन आणि वेळेवर अंमलबजावणी',
    signIn: 'साइन इन', register: 'आता नोंदणी करा',
    hero1: 'पारदर्शी आणि आधुनिक भारताची उभारणी',
    hero2: 'AI द्वारे सार्वजनिक पायाभूत सुविधांच्या देखरेखीसाठी अधिकृत पोर्टल आणि थेट नागरिक अभिप्राय.',
    citizenPortal: 'नागरिक पोर्टल →', contractorReg: 'कंत्राटदार नोंदणी',
    home: 'मुख्य', about: 'प्रगतीबद्दल', tenders: 'सक्रिय निविदा',
    citizens: 'नागरिक जोडणी', circulars: 'परिपत्रक आणि आदेश',
    nav_pragati: 'प्रगतीमीटर', nav_civic: 'सिव्हिक हिरो',
    live_badge: 'थेट · भारत · वित्त वर्ष 2025–26',
    live_card: 'थेट डॅशबोर्ड अवलोकन',
    projects: 'प्रकल्प', funds: 'सत्यापित निधी', citizens_count: 'नागरिक', ai_flagged: 'AI चिन्हांकित',
    ai_alert: 'AI अलर्ट',
    monitored: 'देखरेख प्रकल्प', funds_verified: 'AI द्वारे सत्यापित निधी', citizens_engaged: 'नागरिक सहभाग',
    map_title: 'थेट प्रकल्प भूगोल',
    map_sub: 'भारतात रिअल-टाइममध्ये चालणाऱ्या पायाभूत सुविधा प्रकल्पांचे दृश्यमान करणे.',
    services_title: 'प्रमुख उपक्रम आणि सेवा',
    s1_title: 'ई-टेंडरिंग आणि ब्लाइंड बिड्स', s1_desc: 'नोंदणीकृत कंत्राटदारांसाठी निष्पक्ष, स्पर्धात्मक आणि एन्क्रिप्टेड बोली.', s1_link: 'निविदा पहा →',
    s2_title: 'AI तक्रार निवारण', s2_desc: 'प्रगती AI चॅटबॉटद्वारे थेट नोडल अधिकाऱ्यांकडे तक्रारी नोंदवा.', s2_link: 'तक्रार नोंदवा →',
    s3_title: 'नागरिक सत्यापन', s3_desc: 'जमिनीवरील मूल्य सर्वेक्षण सादर करून राष्ट्र-उभारणीत योगदान द्या.', s3_link: 'सहभागी व्हा →',
    gov_of_india: 'भारत सरकार', ministry: 'नगर पायाभूत सुविधा आणि विकास मंत्रालय',
    skip: 'मुख्य सामग्रीवर जा',
    footer_desc: 'शासन पारदर्शकता सुधारण्यासाठी डिजिटल इंडिया उपक्रमांतर्गत डिझाइन आणि विकसित.',
    imp_links: 'महत्त्वाचे दुवे', platform: 'प्लॅटफॉर्म', help: 'मदत आणि समर्थन',
    pmo: 'पंतप्रधान कार्यालय', digital_india: 'डिजिटल इंडिया', mygov: 'माईगव पोर्टल', nic: 'राष्ट्रीय माहिती केंद्र',
    public_dash: 'सार्वजनिक डॅशबोर्ड', fund_flow: 'निधी प्रवाह ट्रॅकर', scheme_analytics: 'योजना विश्लेषण', ai_alert_centre: 'AI अलर्ट केंद्र', project_map: 'प्रकल्प नकाशा',
    contact_nodal: 'नोडल अधिकाऱ्यांशी संपर्क', toll_free: 'टोल फ्री: 1800-11-XXXX', web_info: 'वेब माहिती व्यवस्थापक', terms: 'अटी आणि शर्ती',
    copyright: 'कॉपीराइट © 2026 प्रगतीदृष्टि प्लॅटफॉर्म. सर्व हक्क राखीव.',
    copyright2: 'राष्ट्रीय विकास परिषदेद्वारे डिझाइन, होस्ट आणि देखभाल.',
    dark_mode: 'डार्क मोड', light_mode: 'लाइट मोड',
  },
  ta: {
    title: 'PragatiDrishti', subtitle: 'செயலூக்கமான ஆட்சி மற்றும் சரியான நேரத்தில் செயல்படுத்தல்',
    signIn: 'உள்நுழைய', register: 'இப்போது பதிவு செய்யுங்கள்',
    hero1: 'வெளிப்படையான மற்றும் நவீன இந்தியாவை உருவாக்குதல்',
    hero2: 'பொது கட்டமைப்பு கண்காணிப்புக்கான அதிகாரப்பூர்வ தளம், AI செலவு சரிபார்ப்பு மற்றும் குடிமக்கள் கருத்துக்களுடன்.',
    citizenPortal: 'குடிமக்கள் போர்டல் →', contractorReg: 'ஒப்பந்தக்காரர் பதிவு',
    home: 'முகப்பு', about: 'PragatiDrishti பற்றி', tenders: 'சுறுசுறுப்பான ஏலங்கள்',
    citizens: 'குடிமக்கள் இணைப்பு', circulars: 'சுற்றறிக்கைகள் மற்றும் ஆணைகள்',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'நேரடி · இந்தியா · நிதி ஆண்டு 2025–26',
    live_card: 'நேரடி டாஷ்போர்டு கண்ணோட்டம்',
    projects: 'திட்டங்கள்', funds: 'சரிபார்க்கப்பட்ட நிதி', citizens_count: 'குடிமக்கள்', ai_flagged: 'AI கொடியிடப்பட்டது',
    ai_alert: 'AI எச்சரிக்கை',
    monitored: 'கண்காணிக்கப்பட்ட திட்டங்கள்', funds_verified: 'AI மூலம் சரிபார்க்கப்பட்ட நிதி', citizens_engaged: 'ஈடுபட்ட குடிமக்கள்',
    map_title: 'நேரடி திட்ட புவியியல்',
    map_sub: 'இந்தியாவில் நிகழ்நேரத்தில் இயங்கும் உள்கட்டமைப்பு திட்டங்களை காட்சிப்படுத்துதல்.',
    services_title: 'முக்கிய முயற்சிகள் மற்றும் சேவைகள்',
    s1_title: 'ஈ-டெண்டரிங் மற்றும் ப்ளைண்ட் பிட்ஸ்', s1_desc: 'நியமிக்கப்பட்ட ஒப்பந்தக்காரர்களுக்கான நியாயமான மற்றும் குறியாக்கம் செய்யப்பட்ட ஏல சுற்றுச்சூழல்.', s1_link: 'டெண்டர்களை பார்க்கவும் →',
    s2_title: 'AI குறை தீர்வு', s2_desc: 'PragatiDrishti AI chatbot மூலம் நோடல் அதிகாரிகளிடம் நேரடியாக புகார்களை பதிவு செய்யுங்கள்.', s2_link: 'புகார் பதிவு செய்யுங்கள் →',
    s3_title: 'குடிமக்கள் சரிபார்ப்பு', s3_desc: 'தரைநிலை விலை ஆய்வுகளை சமர்ப்பித்து தேசிய கட்டுமானத்தில் பங்களியுங்கள்.', s3_link: 'பங்கேற்கவும் →',
    gov_of_india: 'இந்திய அரசு', ministry: 'நகர உள்கட்டமைப்பு மற்றும் மேம்பாட்டு அமைச்சகம்',
    skip: 'முக்கிய உள்ளடக்கத்திற்கு செல்லுங்கள்',
    footer_desc: 'ஆட்சி வெளிப்படைத்தன்மையை மேம்படுத்துவதற்காக டிஜிட்டல் இந்தியா முயற்சியின் கீழ் வடிவமைக்கப்பட்டது.',
    imp_links: 'முக்கிய இணைப்புகள்', platform: 'தளம்', help: 'உதவி மற்றும் ஆதரவு',
    pmo: 'பிரதம மந்திரி அலுவலகம்', digital_india: 'டிஜிட்டல் இந்தியா', mygov: 'MyGov போர்டல்', nic: 'தேசிய தகவல் மையம்',
    public_dash: 'பொது டாஷ்போர்டு', fund_flow: 'நிதி ஓட்ட கண்காணிப்பு', scheme_analytics: 'திட்ட பகுப்பாய்வு', ai_alert_centre: 'AI எச்சரிக்கை மையம்', project_map: 'திட்ட வரைபடம்',
    contact_nodal: 'நோடல் அதிகாரிகளை தொடர்பு கொள்ளுங்கள்', toll_free: 'இலவச அழைப்பு: 1800-11-XXXX', web_info: 'வெப் தகவல் மேலாளர்', terms: 'விதிமுறைகள் மற்றும் நிபந்தனைகள்',
    copyright: 'பதிப்புரிமை © 2026 PragatiDrishti தளம். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    copyright2: 'தேசிய மேம்பாட்டு கவுன்சிலால் வடிவமைக்கப்பட்டது.',
    dark_mode: 'இருண்ட முறை', light_mode: 'ஒளி முறை',
  },
  bn: {
    title: 'PragatiDrishti', subtitle: 'সক্রিয় শাসন এবং সময়মতো বাস্তবায়ন',
    signIn: 'সাইন ইন', register: 'এখনই নিবন্ধন করুন',
    hero1: 'স্বচ্ছ ও আধুনিক ভারত গড়া',
    hero2: 'এআই খরচ-যাচাই এবং নাগরিক প্রতিক্রিয়া দ্বারা চালিত সরকারি অবকাঠামো পর্যবেক্ষণের জন্য অফিসিয়াল পোর্টাল।',
    citizenPortal: 'নাগরিক পোর্টাল →', contractorReg: 'ঠিকাদার নিবন্ধন',
    home: 'হোম', about: 'PragatiDrishti সম্পর্কে', tenders: 'সক্রিয় দরপত্র',
    citizens: 'নাগরিক সংযোগ', circulars: 'সার্কুলার ও আদেশ',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'লাইভ · ভারত · আর্থিক বছর 2025–26',
    live_card: 'লাইভ ড্যাশবোর্ড সংক্ষিপ্তসার',
    projects: 'প্রকল্প', funds: 'যাচাইকৃত তহবিল', citizens_count: 'নাগরিক', ai_flagged: 'AI চিহ্নিত',
    ai_alert: 'AI সতর্কতা',
    monitored: 'পর্যবেক্ষণ প্রকল্প', funds_verified: 'AI দ্বারা যাচাইকৃত তহবিল', citizens_engaged: 'নিযুক্ত নাগরিক',
    map_title: 'লাইভ প্রকল্প ভূগোল',
    map_sub: 'ভারতে রিয়েল-টাইমে পরিচালিত অবকাঠামো প্রকল্পগুলি কল্পনা করা।',
    services_title: 'মূল উদ্যোগ ও পরিষেবা',
    s1_title: 'ই-টেন্ডারিং ও ব্লাইন্ড বিড', s1_desc: 'নথিভুক্ত ঠিকাদারদের জন্য ন্যায্য, প্রতিযোগিতামূলক এবং এনক্রিপ্টেড বিডিং।', s1_link: 'টেন্ডার দেখুন →',
    s2_title: 'AI অভিযোগ নিষ্পত্তি', s2_desc: 'PragatiDrishti AI চ্যাটবটের মাধ্যমে সরাসরি নোডাল অফিসারদের কাছে অভিযোগ দায়ের করুন।', s2_link: 'অভিযোগ দায়ের করুন →',
    s3_title: 'নাগরিক যাচাইকরণ', s3_desc: 'গ্রাউন্ড-লেভেল মূল্য জরিপ জমা দিয়ে জাতি গঠনে অবদান রাখুন।', s3_link: 'অংশগ্রহণ করুন →',
    gov_of_india: 'ভারত সরকার', ministry: 'নগর অবকাঠামো ও উন্নয়ন মন্ত্রণালয়',
    skip: 'মূল বিষয়বস্তুতে যান',
    footer_desc: 'শাসন স্বচ্ছতা উন্নত করতে ডিজিটাল ইন্ডিয়া উদ্যোগের অধীনে ডিজাইন ও উন্নত।',
    imp_links: 'গুরুত্বপূর্ণ লিঙ্ক', platform: 'প্ল্যাটফর্ম', help: 'সাহায্য ও সহায়তা',
    pmo: 'প্রধানমন্ত্রীর কার্যালয়', digital_india: 'ডিজিটাল ইন্ডিয়া', mygov: 'MyGov পোর্টাল', nic: 'জাতীয় তথ্যবিজ্ঞান কেন্দ্র',
    public_dash: 'সরকারি ড্যাশবোর্ড', fund_flow: 'তহবিল প্রবাহ ট্র্যাকার', scheme_analytics: 'প্রকল্প বিশ্লেষণ', ai_alert_centre: 'AI সতর্কতা কেন্দ্র', project_map: 'প্রকল্প মানচিত্র',
    contact_nodal: 'নোডাল অফিসারদের সাথে যোগাযোগ', toll_free: 'টোল ফ্রি: 1800-11-XXXX', web_info: 'ওয়েব তথ্য ব্যবস্থাপক', terms: 'নিয়ম ও শর্তাবলী',
    copyright: 'কপিরাইট © 2026 PragatiDrishti প্ল্যাটফর্ম। সর্বস্বত্ব সংরক্ষিত।',
    copyright2: 'জাতীয় উন্নয়ন পরিষদ কর্তৃক ডিজাইন, হোস্ট এবং রক্ষণাবেক্ষণ।',
    dark_mode: 'ডার্ক মোড', light_mode: 'লাইট মোড',
  },
  te: {
    title: 'PragatiDrishti', subtitle: 'చురుకైన పాలన మరియు సకాలంలో అమలు',
    signIn: 'సైన్ ఇన్', register: 'ఇప్పుడు నమోదు చేయండి',
    hero1: 'పారదర్శక మరియు ఆధునిక భారతాన్ని నిర్మించడం',
    hero2: 'AI ధర ధృవీకరణ మరియు పౌర అభిప్రాయంతో ప్రభుత్వ మౌలిక సదుపాయాల పర్యవేక్షణ కోసం అధికారిక పోర్టల్.',
    citizenPortal: 'పౌర పోర్టల్ →', contractorReg: 'కాంట్రాక్టర్ నమోదు',
    home: 'హోమ్', about: 'PragatiDrishti గురించి', tenders: 'టెండర్లు',
    citizens: 'పౌర సంబంధం', circulars: 'సర్క్యులర్లు మరియు ఆదేశాలు',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'లైవ్ · భారతదేశం · ఆర్థిక సంవత్సరం 2025–26',
    live_card: 'లైవ్ డ్యాష్‌బోర్డ్ అవలోకనం',
    projects: 'ప్రాజెక్టులు', funds: 'ధృవీకరించిన నిధులు', citizens_count: 'పౌరులు', ai_flagged: 'AI జెండా పేసింది',
    ai_alert: 'AI హెచ్చరిక',
    monitored: 'పర్యవేక్షించిన ప్రాజెక్టులు', funds_verified: 'AI ద్వారా ధృవీకరించిన నిధులు', citizens_engaged: 'నిమగ్నమైన పౌరులు',
    map_title: 'లైవ్ ప్రాజెక్ట్ భౌగోళికత',
    map_sub: 'భారతదేశంలో నిజ-సమయంలో నిర్వహించబడే మౌలిక సదుపాయాల ప్రాజెక్టులను దృశ్యమానం చేయడం.',
    services_title: 'ముఖ్యమైన చొరవలు మరియు సేవలు',
    s1_title: 'ఈ-టెండరింగ్ మరియు బ్లైండ్ బిడ్స్', s1_desc: 'నమోదు చేసిన కాంట్రాక్టర్లకు న్యాయమైన, పోటీతత్వ మరియు గుప్తీకరించిన బిడ్డింగ్.', s1_link: 'టెండర్లు చూడండి →',
    s2_title: 'AI ఫిర్యాదు పరిష్కారం', s2_desc: 'PragatiDrishti AI chatbot ద్వారా నేరుగా నోడల్ అధికారులకు ఫిర్యాదులు నమోదు చేయండి.', s2_link: 'ఫిర్యాదు నమోదు చేయండి →',
    s3_title: 'పౌర ధృవీకరణ', s3_desc: 'భూస్థాయి ధర సర్వేలు సమర్పించడం ద్వారా జాతి నిర్మాణంలో సహకరించండి.', s3_link: 'పాల్గొనండి →',
    gov_of_india: 'భారత ప్రభుత్వం', ministry: 'పట్టణ మౌలిక సదుపాయాలు మరియు అభివృద్ధి మంత్రిత్వ శాఖ',
    skip: 'ముఖ్య కంటెంట్‌కు వెళ్లండి',
    footer_desc: 'పాలన పారదర్శకతను మెరుగుపర్చడానికి డిజిటల్ ఇండియా కార్యక్రమం కింద రూపొందించబడింది.',
    imp_links: 'ముఖ్యమైన లింక్‌లు', platform: 'ప్లాట్‌ఫారమ్', help: 'సహాయం మరియు మద్దతు',
    pmo: 'ప్రధానమంత్రి కార్యాలయం', digital_india: 'డిజిటల్ ఇండియా', mygov: 'MyGov పోర్టల్', nic: 'జాతీయ సమాచార కేంద్రం',
    public_dash: 'పబ్లిక్ డ్యాష్‌బోర్డ్', fund_flow: 'ఫండ్ ఫ్లో ట్రాకర్', scheme_analytics: 'పథకం విశ్లేషణ', ai_alert_centre: 'AI హెచ్చరిక కేంద్రం', project_map: 'ప్రాజెక్ట్ మ్యాప్',
    contact_nodal: 'నోడల్ అధికారులను సంప్రదించండి', toll_free: 'టోల్ ఫ్రీ: 1800-11-XXXX', web_info: 'వెబ్ సమాచార నిర్వాహకుడు', terms: 'నిబంధనలు మరియు షరతులు',
    copyright: 'కాపీరైట్ © 2026 PragatiDrishti ప్లాట్‌ఫారమ్. అన్ని హక్కులు రిజర్వ్ చేయబడ్డాయి.',
    copyright2: 'జాతీయ అభివృద్ధి మండలి ద్వారా రూపొందించబడింది.',
    dark_mode: 'డార్క్ మోడ్', light_mode: 'లైట్ మోడ్',
  },
  gu: {
    title: 'PragatiDrishti', subtitle: 'સક્રિય શાસન અને સમયસર અમલ',
    signIn: 'સાઇન ઇન', register: 'હવે નોંધણી કરો',
    hero1: 'પારદર્શી અને આધુનિક ભારત નિર્માણ',
    hero2: 'AI ખર્ચ-ચકાસણી અને સીધા નાગરિક અભિપ્રાય સાથે જાહેર ઇન્ફ્રાસ્ટ્રક્ચર દેખરેખ માટે સત્તાવાર પોર્ટલ.',
    citizenPortal: 'નાગરિક પોર્ટલ →', contractorReg: 'ઠેકેદાર નોંધણી',
    home: 'હોમ', about: 'PragatiDrishti વિશે', tenders: 'સક્રિય ટેન્ડર',
    citizens: 'નાગરિક જોડાણ', circulars: 'પરિપત્ર અને આદેશ',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'લાઇવ · ભારત · નાણાં વર્ષ 2025–26',
    live_card: 'લાઇવ ડેશબોર્ડ અવલોકન',
    projects: 'પ્રોજેક્ટ', funds: 'ચકાસાયેલ ભંડોળ', citizens_count: 'નાગરિક', ai_flagged: 'AI ચિહ્નિત',
    ai_alert: 'AI ચેતવણી',
    monitored: 'નિગરાની પ્રોજેક્ટ', funds_verified: 'AI દ્વારા ચકાસાયેલ ભંડોળ', citizens_engaged: 'સહભાગી નાગરિક',
    map_title: 'લાઇવ પ્રોજેક્ટ ભૂગોળ',
    map_sub: 'ભારતમાં રિયલ-ટાઇમમાં ચાલતા ઇન્ફ્રાસ્ટ્રક્ચર પ્રોજેક્ટ્સ.',
    services_title: 'મુખ્ય પહેલ અને સેવાઓ',
    s1_title: 'ઈ-ટેન્ડરિંગ અને બ્લાઇન્ડ બિડ', s1_desc: 'સૂચિબદ્ધ ઠેકેદારો માટે ઉચિત, સ્પર્ધાત્મક અને એન્ક્રિપ્ટેડ બોલી.', s1_link: 'ટેન્ડર જુઓ →',
    s2_title: 'AI ફરિયાદ નિવારણ', s2_desc: 'PragatiDrishti AI chatbot દ્વારા સીધા નોડલ અધિકારીઓ સમક્ષ ફરિયાદ નોંધો.', s2_link: 'ફરિયાદ નોંધો →',
    s3_title: 'નાગરિક સત્યાપન', s3_desc: 'જમીની સ્તરે ભાવ સર્વે સબમિટ કરીને રાષ્ટ્ર-નિર્માણમાં ફાળો આપો.', s3_link: 'ભાગ લો →',
    gov_of_india: 'ભારત સરકાર', ministry: 'શહેરી ઇન્ફ્રાસ્ટ્રક્ચર અને વિકાસ મંત્રાલય',
    skip: 'મુખ્ય સામગ્રી પર જાઓ',
    footer_desc: 'શાસન પારદર્શિતા સુધારવા માટે ડિજિટલ ઇન્ડિયા પહેલ હેઠળ ડિઝાઇન.',
    imp_links: 'મહત્ત્વપૂર્ણ લિંક', platform: 'પ્લેટફૉર્મ', help: 'મદદ અને સહાય',
    pmo: 'વડાપ્રધાન કાર્યાલય', digital_india: 'ડિજિટલ ઇન્ડિયા', mygov: 'MyGov પોર્ટલ', nic: 'રાષ્ટ્રીય માહિતી કેન્દ્ર',
    public_dash: 'જાહેર ડેશબોર્ડ', fund_flow: 'ભંડોળ પ્રવાહ ટ્રેકર', scheme_analytics: 'યોજના વિશ્લેષણ', ai_alert_centre: 'AI ચેતવણી કેન્દ્ર', project_map: 'પ્રોજેક્ટ નકશો',
    contact_nodal: 'નોડલ અધિકારીઓ સાથે સંપર્ક', toll_free: 'ટોલ ફ્રી: 1800-11-XXXX', web_info: 'વેબ માહિતી મેનેજર', terms: 'નિયમો અને શરતો',
    copyright: 'કૉપિરાઇટ © 2026 PragatiDrishti Platform. તમામ અધિકારો સુરક્ષિત.',
    copyright2: 'રાષ્ટ્રીય વિકાસ પરિષદ દ્વારા ડિઝાઇન, હોસ્ટ અને જાળવણી.',
    dark_mode: 'ડાર્ક મોડ', light_mode: 'લાઇટ મોડ',
  },
  kn: {
    title: 'PragatiDrishti', subtitle: 'ಸಕ್ರಿಯ ಆಡಳಿತ ಮತ್ತು ಸಕಾಲಿಕ ಅನುಷ್ಠಾನ',
    signIn: 'ಸೈನ್ ಇನ್', register: 'ಈಗ ನೋಂದಾಯಿಸಿ',
    hero1: 'ಪಾರದರ್ಶಕ ಮತ್ತು ಆಧುನಿಕ ಭಾರತ ನಿರ್ಮಾಣ',
    hero2: 'AI ವೆಚ್ಚ-ಪರಿಶೀಲನೆ ಮತ್ತು ನೇರ ನಾಗರಿಕ ಪ್ರತಿಕ್ರಿಯೆಯೊಂದಿಗೆ ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಮೇಲ್ವಿಚಾರಣೆಗಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್.',
    citizenPortal: 'ನಾಗರಿಕ ಪೋರ್ಟಲ್ →', contractorReg: 'ಗುತ್ತಿಗೆದಾರ ನೋಂದಣಿ',
    home: 'ಮನೆ', about: 'PragatiDrishti ಬಗ್ಗೆ', tenders: 'ಸಕ್ರಿಯ ಟೆಂಡರ್‌ಗಳು',
    citizens: 'ನಾಗರಿಕ ಸಂಪರ್ಕ', circulars: 'ಸುತ್ತೋಲೆಗಳು ಮತ್ತು ಆದೇಶಗಳು',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'ಲೈವ್ · ಭಾರತ · ಹಣಕಾಸು ವರ್ಷ 2025–26',
    live_card: 'ಲೈವ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಅವಲೋಕನ',
    projects: 'ಯೋಜನೆಗಳು', funds: 'ಪರಿಶೀಲಿಸಿದ ನಿಧಿ', citizens_count: 'ನಾಗರಿಕರು', ai_flagged: 'AI ಫ್ಲ್ಯಾಗ್ ಮಾಡಿದೆ',
    ai_alert: 'AI ಎಚ್ಚರಿಕೆ',
    monitored: 'ಮೇಲ್ವಿಚಾರಣೆ ಯೋಜನೆಗಳು', funds_verified: 'AI ಮೂಲಕ ಪರಿಶೀಲಿಸಿದ ನಿಧಿ', citizens_engaged: 'ತೊಡಗಿಸಿಕೊಂಡ ನಾಗರಿಕರು',
    map_title: 'ಲೈವ್ ಯೋಜನೆ ಭೂಗೋಳ',
    map_sub: 'ಭಾರತದಲ್ಲಿ ನೈಜ-ಸಮಯದಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿರುವ ಮೂಲಸೌಕರ್ಯ ಯೋಜನೆಗಳನ್ನು ದೃಶ್ಯೀಕರಿಸುವುದು.',
    services_title: 'ಪ್ರಮುಖ ಉಪಕ್ರಮಗಳು ಮತ್ತು ಸೇವೆಗಳು',
    s1_title: 'ಇ-ಟೆಂಡರಿಂಗ್ ಮತ್ತು ಬ್ಲೈಂಡ್ ಬಿಡ್ಸ್', s1_desc: 'ನೋಂದಾಯಿಸಿದ ಗುತ್ತಿಗೆದಾರರಿಗೆ ನ್ಯಾಯಯುತ, ಸ್ಪರ್ಧಾತ್ಮಕ ಮತ್ತು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಬಿಡ್ಡಿಂಗ್.', s1_link: 'ಟೆಂಡರ್‌ಗಳನ್ನು ನೋಡಿ →',
    s2_title: 'AI ದೂರು ನಿವಾರಣೆ', s2_desc: 'PragatiDrishti AI chatbot ಮೂಲಕ ನೇರವಾಗಿ ನೋಡಲ್ ಅಧಿಕಾರಿಗಳಿಗೆ ದೂರುಗಳನ್ನು ದಾಖಲಿಸಿ.', s2_link: 'ದೂರು ದಾಖಲಿಸಿ →',
    s3_title: 'ನಾಗರಿಕ ಪರಿಶೀಲನೆ', s3_desc: 'ಭೂಮಿ ಮಟ್ಟದ ಬೆಲೆ ಸಮೀಕ್ಷೆಗಳನ್ನು ಸಲ್ಲಿಸಿ ರಾಷ್ಟ್ರ ನಿರ್ಮಾಣಕ್ಕೆ ಕೊಡುಗೆ ನೀಡಿ.', s3_link: 'ಭಾಗವಹಿಸಿ →',
    gov_of_india: 'ಭಾರತ ಸರ್ಕಾರ', ministry: 'ನಗರ ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಅಭಿವೃದ್ಧಿ ಸಚಿವಾಲಯ',
    skip: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ',
    footer_desc: 'ಆಡಳಿತ ಪಾರದರ್ಶಕತೆ ಸುಧಾರಿಸಲು ಡಿಜಿಟಲ್ ಇಂಡಿಯಾ ಉಪಕ್ರಮದಡಿ ವಿನ್ಯಾಸ.',
    imp_links: 'ಮುಖ್ಯ ಲಿಂಕ್‌ಗಳು', platform: 'ಪ್ಲಾಟ್‌ಫಾರ್ಮ್', help: 'ಸಹಾಯ ಮತ್ತು ಬೆಂಬಲ',
    pmo: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಾರ್ಯಾಲಯ', digital_india: 'ಡಿಜಿಟಲ್ ಇಂಡಿಯಾ', mygov: 'MyGov ಪೋರ್ಟಲ್', nic: 'ರಾಷ್ಟ್ರೀಯ ಮಾಹಿತಿ ಕೇಂದ್ರ',
    public_dash: 'ಸಾರ್ವಜನಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', fund_flow: 'ನಿಧಿ ಹರಿವು ಟ್ರ್ಯಾಕರ್', scheme_analytics: 'ಯೋಜನೆ ವಿಶ್ಲೇಷಣೆ', ai_alert_centre: 'AI ಎಚ್ಚರಿಕೆ ಕೇಂದ್ರ', project_map: 'ಯೋಜನೆ ನಕ್ಷೆ',
    contact_nodal: 'ನೋಡಲ್ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ', toll_free: 'ಟೋಲ್ ಫ್ರೀ: 1800-11-XXXX', web_info: 'ವೆಬ್ ಮಾಹಿತಿ ವ್ಯವಸ್ಥಾಪಕ', terms: 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು',
    copyright: 'ಕಾಪಿರೈಟ್ © 2026 PragatiDrishti Platform. ಎಲ್ಲ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',
    copyright2: 'ರಾಷ್ಟ್ರೀಯ ಅಭಿವೃದ್ಧಿ ಪರಿಷತ್ ವಿನ್ಯಾಸಗೊಳಿಸಿದೆ.',
    dark_mode: 'ಡಾರ್ಕ್ ಮೋಡ್', light_mode: 'ಲೈಟ್ ಮೋಡ್',
  },
  pa: {
    title: 'PragatiDrishti', subtitle: 'ਸਰਗਰਮ ਸ਼ਾਸਨ ਅਤੇ ਸਮੇਂ ਸਿਰ ਲਾਗੂਕਰਨ',
    signIn: 'ਸਾਈਨ ਇਨ', register: 'ਹੁਣੇ ਰਜਿਸਟਰ ਕਰੋ',
    hero1: 'ਪਾਰਦਰਸ਼ੀ ਅਤੇ ਆਧੁਨਿਕ ਭਾਰਤ ਦਾ ਨਿਰਮਾਣ',
    hero2: 'AI ਲਾਗਤ-ਜਾਂਚ ਅਤੇ ਸਿੱਧੇ ਨਾਗਰਿਕ ਫ਼ੀਡਬੈਕ ਨਾਲ ਜਨਤਕ ਬੁਨਿਆਦੀ ਢਾਂਚੇ ਦੀ ਨਿਗਰਾਨੀ ਲਈ ਅਧਿਕਾਰਤ ਪੋਰਟਲ।',
    citizenPortal: 'ਨਾਗਰਿਕ ਪੋਰਟਲ →', contractorReg: 'ਠੇਕੇਦਾਰ ਰਜਿਸਟ੍ਰੇਸ਼ਨ',
    home: 'ਹੋਮ', about: 'PragatiDrishti ਬਾਰੇ', tenders: 'ਸਰਗਰਮ ਟੈਂਡਰ',
    citizens: 'ਨਾਗਰਿਕ ਜੁੜਾਅ', circulars: 'ਸਰਕੂਲਰ ਅਤੇ ਆਦੇਸ਼',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'ਲਾਈਵ · ਭਾਰਤ · ਵਿੱਤੀ ਸਾਲ 2025–26',
    live_card: 'ਲਾਈਵ ਡੈਸ਼ਬੋਰਡ ਝਲਕ',
    projects: 'ਪ੍ਰੋਜੈਕਟ', funds: 'ਤਸਦੀਕ ਫੰਡ', citizens_count: 'ਨਾਗਰਿਕ', ai_flagged: 'AI ਨਿਸ਼ਾਨਦੇਹੀ',
    ai_alert: 'AI ਚੇਤਾਵਨੀ',
    monitored: 'ਨਿਗਰਾਨੀ ਪ੍ਰੋਜੈਕਟ', funds_verified: 'AI ਦੁਆਰਾ ਤਸਦੀਕ ਫੰਡ', citizens_engaged: 'ਜੁੜੇ ਨਾਗਰਿਕ',
    map_title: 'ਲਾਈਵ ਪ੍ਰੋਜੈਕਟ ਭੂਗੋਲ',
    map_sub: 'ਭਾਰਤ ਵਿੱਚ ਅਸਲ-ਸਮੇਂ ਵਿੱਚ ਚੱਲ ਰਹੇ ਬੁਨਿਆਦੀ ਢਾਂਚੇ ਦੇ ਪ੍ਰੋਜੈਕਟਾਂ ਦੀ ਕਲਪਨਾ।',
    services_title: 'ਮੁੱਖ ਪਹਿਲਕਦਮੀਆਂ ਅਤੇ ਸੇਵਾਵਾਂ',
    s1_title: 'ਈ-ਟੈਂਡਰਿੰਗ ਅਤੇ ਬਲਾਈਂਡ ਬਿਡ', s1_desc: 'ਰਜਿਸਟਰਡ ਠੇਕੇਦਾਰਾਂ ਲਈ ਨਿਰਪੱਖ, ਮੁਕਾਬਲੇਬਾਜ਼ ਅਤੇ ਐਨਕ੍ਰਿਪਟਡ ਬਿਡਿੰਗ।', s1_link: 'ਟੈਂਡਰ ਦੇਖੋ →',
    s2_title: 'AI ਸ਼ਿਕਾਇਤ ਨਿਵਾਰਨ', s2_desc: 'PragatiDrishti AI chatbot ਰਾਹੀਂ ਸਿੱਧੇ ਨੋਡਲ ਅਧਿਕਾਰੀਆਂ ਨੂੰ ਸ਼ਿਕਾਇਤਾਂ ਦਰਜ ਕਰੋ।', s2_link: 'ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ →',
    s3_title: 'ਨਾਗਰਿਕ ਤਸਦੀਕ', s3_desc: 'ਜ਼ਮੀਨੀ ਕੀਮਤ ਸਰਵੇਖਣ ਜਮ੍ਹਾਂ ਕਰਕੇ ਰਾਸ਼ਟਰ-ਨਿਰਮਾਣ ਵਿੱਚ ਯੋਗਦਾਨ ਦਿਓ।', s3_link: 'ਭਾਗ ਲਓ →',
    gov_of_india: 'ਭਾਰਤ ਸਰਕਾਰ', ministry: 'ਸ਼ਹਿਰੀ ਬੁਨਿਆਦੀ ਢਾਂਚਾ ਅਤੇ ਵਿਕਾਸ ਮੰਤਰਾਲਾ',
    skip: 'ਮੁੱਖ ਸਮੱਗਰੀ ਤੇ ਜਾਓ',
    footer_desc: 'ਸ਼ਾਸਨ ਪਾਰਦਰਸ਼ਤਾ ਵਧਾਉਣ ਲਈ ਡਿਜੀਟਲ ਇੰਡੀਆ ਪਹਿਲਕਦਮੀ ਅਧੀਨ ਡਿਜ਼ਾਈਨ।',
    imp_links: 'ਮਹੱਤਵਪੂਰਨ ਲਿੰਕ', platform: 'ਪਲੇਟਫਾਰਮ', help: 'ਮਦਦ ਅਤੇ ਸਹਾਇਤਾ',
    pmo: 'ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਦਫਤਰ', digital_india: 'ਡਿਜੀਟਲ ਇੰਡੀਆ', mygov: 'MyGov ਪੋਰਟਲ', nic: 'ਰਾਸ਼ਟਰੀ ਜਾਣਕਾਰੀ ਕੇਂਦਰ',
    public_dash: 'ਜਨਤਕ ਡੈਸ਼ਬੋਰਡ', fund_flow: 'ਫੰਡ ਫਲੋ ਟ੍ਰੈਕਰ', scheme_analytics: 'ਯੋਜਨਾ ਵਿਸ਼ਲੇਸ਼ਣ', ai_alert_centre: 'AI ਚੇਤਾਵਨੀ ਕੇਂਦਰ', project_map: 'ਪ੍ਰੋਜੈਕਟ ਨਕਸ਼ਾ',
    contact_nodal: 'ਨੋਡਲ ਅਧਿਕਾਰੀਆਂ ਨਾਲ ਸੰਪਰਕ', toll_free: 'ਟੋਲ ਫ੍ਰੀ: 1800-11-XXXX', web_info: 'ਵੈੱਬ ਜਾਣਕਾਰੀ ਪ੍ਰਬੰਧਕ', terms: 'ਨਿਯਮ ਅਤੇ ਸ਼ਰਤਾਂ',
    copyright: 'ਕਾਪੀਰਾਈਟ © 2026 PragatiDrishti Platform. ਸਾਰੇ ਹੱਕ ਸੁਰੱਖਿਅਤ।',
    copyright2: 'ਰਾਸ਼ਟਰੀ ਵਿਕਾਸ ਕੌਂਸਲ ਦੁਆਰਾ ਡਿਜ਼ਾਈਨ।',
    dark_mode: 'ਡਾਰਕ ਮੋਡ', light_mode: 'ਲਾਈਟ ਮੋਡ',
  },
  or: {
    title: 'PragatiDrishti', subtitle: 'ସକ୍ରିୟ ଶାସନ ଏବଂ ସମୟୋଚିତ ବାସ୍ତବାୟନ',
    signIn: 'ସାଇନ ଇନ', register: 'ଏବେ ପଞ୍ଜୀକରଣ କରନ୍ତୁ',
    hero1: 'ସ୍ୱଚ୍ଛ ଓ ଆଧୁନିକ ଭାରତ ନିର୍ମାଣ',
    hero2: 'AI ଖର୍ଚ୍ଚ ଯାଞ୍ଚ ଏବଂ ସିଧା ନାଗରିକ ମତାମତ ସହ ସାର୍ବଜନୀନ ଭିତ୍ତିଭୂମି ନିଗରାଣୀ ଲାଗି ଅଧିକୃତ ପୋର୍ଟାଲ।',
    citizenPortal: 'ନାଗରିକ ପୋର୍ଟାଲ →', contractorReg: 'ଠିକାଦାର ପଞ୍ଜୀକରଣ',
    home: 'ଘର', about: 'PragatiDrishti ବିଷୟରେ', tenders: 'ସକ୍ରିୟ ଟେଣ୍ଡର',
    citizens: 'ନାଗରିକ ସଂଯୋଗ', circulars: 'ସର୍କୁଲାର ଓ ଆଦେଶ',
    nav_pragati: 'PragatiMeter', nav_civic: 'Civic Hero',
    live_badge: 'ଲାଇଭ · ଭାରତ · ଆର୍ଥିକ ବର୍ଷ 2025–26',
    live_card: 'ଲାଇଭ ଡ୍ୟାଶବୋର୍ଡ ସାରାଂଶ',
    projects: 'ପ୍ରକଳ୍ପ', funds: 'ଯାଞ୍ଚ ହୋଇଥିବା ଅର୍ଥ', citizens_count: 'ନାଗରିକ', ai_flagged: 'AI ଚିହ୍ନିତ',
    ai_alert: 'AI ସତର୍କତା',
    monitored: 'ନିଗରାଣୀ ପ୍ରକଳ୍ପ', funds_verified: 'AI ଦ୍ୱାରା ଯାଞ୍ଚ ହୋଇଥିବା ଅର୍ଥ', citizens_engaged: 'ଯୁକ୍ତ ନାଗରିକ',
    map_title: 'ଲାଇଭ ପ୍ରକଳ୍ପ ଭୂଗୋଳ',
    map_sub: 'ଭାରତରେ ଯଥାସମୟ ଚାଲୁଥିବା ଭିତ୍ତିଭୂମି ପ୍ରକଳ୍ପଗୁଡ଼ିକ ଦୃଶ୍ୟ।',
    services_title: 'ମୁଖ୍ୟ ପଦକ୍ଷେପ ଓ ସେବା',
    s1_title: 'ଇ-ଟେଣ୍ଡରିଂ ଓ ବ୍ଲାଇଣ୍ଡ ବିଡ', s1_desc: 'ପଞ୍ଜୀଭୁକ୍ତ ଠିକାଦାରଙ୍କ ପାଇଁ ନ୍ୟାୟସଙ୍ଗତ ଓ ଏନ୍‌କ୍ରିପ୍ଟ ବୋଲି ପ୍ରକ୍ରିୟା।', s1_link: 'ଟେଣ୍ଡର ଦେଖନ୍ତୁ →',
    s2_title: 'AI ଅଭିଯୋଗ ସମାଧାନ', s2_desc: 'PragatiDrishti AI chatbot ଜରିଆରେ ନୋଡାଲ ଅଧିକାରୀଙ୍କ ନିକଟ ଅଭିଯୋଗ ଦାଏର କରନ୍ତୁ।', s2_link: 'ଅଭିଯୋଗ ଦାଏର →',
    s3_title: 'ନାଗରିକ ଯାଞ୍ଚ', s3_desc: 'ଭୂମି-ସ୍ତରୀୟ ମୂଲ୍ୟ ସର୍ଭେ ଦାଖଲ କରି ରାଷ୍ଟ୍ର ନିର୍ମାଣରେ ଯୋଗ ଦିଅନ୍ତୁ।', s3_link: 'ଭାଗ ନିଅନ୍ତୁ →',
    gov_of_india: 'ଭାରତ ସରକାର', ministry: 'ନଗର ଭିତ୍ତିଭୂମି ଓ ବିକାଶ ମନ୍ତ୍ରଣାଳୟ',
    skip: 'ମୁଖ୍ୟ ବିଷୟ ବସ୍ତୁକୁ ଯାଆନ୍ତୁ',
    footer_desc: 'ଶାସନ ସ୍ୱଚ୍ଛତା ଉନ୍ନତ କରିବା ଲାଗି ଡିଜିଟାଲ ଇଣ୍ଡିଆ ଅଧୀନରେ ଡିଜାଇନ।',
    imp_links: 'ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଲିଂକ', platform: 'ପ୍ଲାଟଫର୍ମ', help: 'ସହାୟତା',
    pmo: 'ପ୍ରଧାନ ମନ୍ତ୍ରୀ କାର୍ଯ୍ୟାଳୟ', digital_india: 'ଡିଜିଟାଲ ଇଣ୍ଡିଆ', mygov: 'MyGov ପୋର୍ଟାଲ', nic: 'ଜାତୀୟ ସୂଚନା କେନ୍ଦ୍ର',
    public_dash: 'ସାର୍ବଜନୀନ ଡ୍ୟାଶବୋର୍ଡ', fund_flow: 'ଫଣ୍ଡ ଫ୍ଲୋ ଟ୍ରାକର', scheme_analytics: 'ଯୋଜନା ବିଶ୍ଳେଷଣ', ai_alert_centre: 'AI ସତର୍କ କେନ୍ଦ୍ର', project_map: 'ପ୍ରକଳ୍ପ ମ୍ୟାପ',
    contact_nodal: 'ନୋଡାଲ ଅଧିକାରୀ ସଂଯୋଗ', toll_free: 'ଟୋଲ ଫ୍ରି: 1800-11-XXXX', web_info: 'ୱେବ ସୂଚନା ପ୍ରବନ୍ଧକ', terms: 'ନିୟମ ଓ ସର୍ତ',
    copyright: 'ସ୍ୱତ୍ୱ © 2026 PragatiDrishti ପ୍ଲାଟଫର୍ମ। ସବୁ ଅଧିକାର ସୁରକ୍ଷିତ।',
    copyright2: 'ଜାତୀୟ ବିକାଶ ପରିଷଦ ଡିଜାଇନ।',
    dark_mode: 'ଡାର୍କ ମୋଡ', light_mode: 'ଲାଇଟ ମୋଡ',
  },
}

const CITY_POSITIONS = {
  Delhi: { top: '30%', left: '35%' }, Mumbai: { top: '65%', left: '25%' },
  Pune: { top: '68%', left: '28%' }, Lucknow: { top: '40%', left: '55%' },
  Jaipur: { top: '38%', left: '28%' }, Bhopal: { top: '48%', left: '40%' },
  Chennai: { top: '82%', left: '46%' }, Kolkata: { top: '55%', left: '76%' },
  Bengaluru: { top: '80%', left: '38%' }, Hyderabad: { top: '65%', left: '42%' },
}

/* ─── Main Component ─────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ projects: 4230, funding: 8450, citizens: 120500 })
  const [mapData, setMapData] = useState([])
  const [lang, setLang] = useState(() => localStorage.getItem('pragati_lang') || 'en')
  const [langOpen, setLangOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('pragati_theme') || 'light')
  const langRef = useRef(null)
  const t = TRANS[lang] || TRANS.en

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pragati_theme', theme)
  }, [theme])

  // Save lang preference
  useEffect(() => {
    localStorage.setItem('pragati_lang', lang)
  }, [lang])

  useEffect(() => {
    fetch('http://localhost:5000/api/public/map-data')
      .then(r => r.json())
      .then(d => setMapData(Array.isArray(d) ? d : []))
      .catch(() => { })

    const interval = setInterval(() => {
      setStats(p => ({
        projects: p.projects + Math.floor(Math.random() * 2),
        funding: p.funding + Math.floor(Math.random() * 5),
        citizens: p.citizens + Math.floor(Math.random() * 10),
      }))
    }, 3000)

    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    const onOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => {
      clearInterval(interval)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mousedown', onOutside)
    }
  }, [])

  const toggleTheme = () => setTheme(p => p === 'light' ? 'dark' : 'light')

  return (
    <div className={styles.page}>

      {/* ── Top Banner ──
      <div className={styles.topBanner}>
        <div className={styles.topBannerLeft}>
          <span>🇮🇳 {t.gov_of_india}</span>
          <span className={styles.sep}>|</span>
          <span>{t.ministry}</span>
        </div>
        {/* <div className={styles.topBannerRight}>
          <a href="#">{t.skip}</a>
          <a href="#">A- | A | A+</a>
        </div> 
      </div> */}

      {/* ── UNIFIED HEADER ── */}
      <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ''}`}>
        <div className={styles.headerInner}>

          {/* Logo */}
          <div className={styles.logoArea}>
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
              alt="Satyamev Jayate"
              className={styles.emblemImg}
            />
            <div className={styles.logoText}>
              <h1 className={styles.logoTitle}>{t.title}</h1>
              <p className={styles.logoSub}>{t.subtitle}</p>
            </div>
          </div>

          {/* Nav */}
          <nav className={styles.navLinks}>
            <a href="#" className={`${styles.navLink} ${styles.navLinkActive}`}>
              {t.home}
            </a>

            <a href="#about" className={styles.navLink}>
              {t.about}
            </a>

            <a href="#projects" className={styles.navLink}>
              {t.live_projects}
            </a>

            <a href="#features" className={styles.navLink}>
              {t.features}
            </a>

            <a href="#contact" className={styles.navLink}>
              {t.contact}
            </a>
          </nav>

          {/* Right controls */}
          <div className={styles.headerRight}>

            {/* Dark/Light toggle */}
            <button
              className={styles.themeBtn}
              onClick={toggleTheme}
              title={theme === 'light' ? t.dark_mode : t.light_mode}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {/* Language switcher */}
            <div className={styles.langWrap} ref={langRef}>
              <button className={styles.langBtn} onClick={() => setLangOpen(v => !v)}>
                🌐 {LANGUAGES.find(l => l.code === lang)?.native}
                <span className={langOpen ? styles.chevronUp : styles.chevronDown}>▾</span>
              </button>
              {langOpen && (
                <div className={styles.langDropdown}>
                  <div className={styles.langDropTitle}>Language / भाषा</div>
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      className={`${styles.langOption} ${lang === l.code ? styles.langOptionActive : ''}`}
                      onClick={() => { setLang(l.code); setLangOpen(false) }}
                    >
                      <span>{l.native}</span>
                      <span style={{ fontSize: '0.72rem', opacity: 0.5 }}>{l.label}</span>
                      {lang === l.code && <span className={styles.langCheck}>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link to="/login" className={styles.btnOutline}>{t.signIn}</Link>
            <Link to="/signup" className={styles.btnPrimary}>{t.register}</Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section className={styles.hero}>
        <div className={styles.heroBgGrid} aria-hidden />
        <div className={styles.heroBlob1} aria-hidden />
        <div className={styles.heroBlob2} aria-hidden />
        <div className={styles.heroBlob3} aria-hidden />
        <div className={styles.heroScanLine} aria-hidden />
        <div className={styles.heroOrbit1} aria-hidden />
        <div className={styles.heroOrbit2} aria-hidden />

        <div className={styles.heroInner}>
          <div className={styles.heroLeft}>
            <div className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} />
              {t.live_badge}
            </div>
            <h2 className={styles.heroHeading}>{t.hero1}</h2>
            <p className={styles.heroSub}>{t.hero2}</p>
            <div className={styles.heroCtas}>
              <Link to="/signup" className={styles.ctaOrange}>{t.citizenPortal}</Link>
              <Link to="/signup" className={styles.ctaWhite}>{t.contractorReg}</Link>
            </div>
          </div>

          {/* Live fund card */}
          <div className={styles.heroCard}>
            <div className={styles.heroCardHd}>
              <span className={styles.heroCardTitle}>{t.live_card}</span>
              <span className={styles.liveBadge}><span className={styles.liveDot} />Live</span>
            </div>
            <div className={styles.heroMiniGrid}>
              <div className={styles.miniStat}><div className={styles.miniVal}>{stats.projects.toLocaleString()}+</div><div className={styles.miniLbl}>{t.projects}</div></div>
              <div className={styles.miniStat}><div className={styles.miniVal}>₹{stats.funding.toLocaleString()}Cr</div><div className={styles.miniLbl}>{t.funds}</div></div>
              <div className={styles.miniStat}><div className={styles.miniVal}>{stats.citizens.toLocaleString()}+</div><div className={styles.miniLbl}>{t.citizens_count}</div></div>
              <div className={`${styles.miniStat} ${styles.miniAlert}`}><div className={styles.miniVal}>148</div><div className={styles.miniLbl}>{t.ai_flagged}</div></div>
            </div>
            {[
              { n: 'PMGSY Roads', p: 82, c: '#4f7ef8' },
              { n: 'Jal Jeevan', p: 76, c: '#22c55e' },
              { n: 'NREGA', p: 61, c: '#f59e0b' },
              { n: 'Smart Cities', p: 44, c: '#ef4444' }
            ].map(b => (
              <div key={b.n} className={styles.barRow}>
                <span className={styles.barLbl}>{b.n}</span>
                <div className={styles.barTrack}><div className={styles.barFill} style={{ width: `${b.p}%`, background: b.c }} /></div>
                <span className={styles.barPct}>{b.p}%</span>
              </div>
            ))}
            <div className={styles.alertStrip}>
              <span className={styles.alertDot} />
              <span><strong>{t.ai_alert}:</strong> Nashik Road — 340% cost overrun flagged</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Statistics ── */}
      <section className={styles.statsBar}>
        <div className={styles.statsBarInner}>
          <div className={styles.statItem}>
            <div className={styles.statVal} style={{ color: '#f97316' }}>{stats.projects.toLocaleString()}+</div>
            <div className={styles.statLbl}>{t.monitored}</div>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.statItem}>
            <div className={styles.statVal} style={{ color: '#2563eb' }}>₹{stats.funding.toLocaleString()} Cr</div>
            <div className={styles.statLbl}>{t.funds_verified}</div>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.statItem}>
            <div className={styles.statVal} style={{ color: '#16a34a' }}>{stats.citizens.toLocaleString()}+</div>
            <div className={styles.statLbl}>{t.citizens_engaged}</div>
          </div>
        </div>
      </section>

      {/* ── 3D Live Project Map ── */}
      <section className={styles.mapSection}>
        <div className={styles.mapInner}>
          <div className={styles.mapLeft}>
            <h2 className={styles.mapTitle}>{t.map_title}</h2>
            <p className={styles.mapSub}>{t.map_sub}</p>
            <div className={styles.cityGrid}>
              {mapData.map(city => (
                <div key={city.city_name} className={styles.cityRow}>
                  <span className={styles.cityName}>{city.city_name}</span>
                  <span className={styles.cityCount}>{city.live_projects} Active</span>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.mapRight}>
            <div
              className={styles.mapModel}
              onMouseOver={e => e.currentTarget.style.transform = 'perspective(1000px) rotateX(35deg) rotateZ(10deg)'}
              onMouseOut={e => e.currentTarget.style.transform = 'perspective(1000px) rotateX(45deg) rotateZ(15deg)'}
            >
              <img src="https://raw.githubusercontent.com/djaiss/mapsicon/master/all/in/vector.svg" alt="India Map" className={styles.mapSvg} />
              {mapData.map(city => {
                const pos = CITY_POSITIONS[city.city_name] || { top: '50%', left: '50%' }
                return (
                  <div key={city.city_name} className={styles.mapPin} style={{ top: pos.top, left: pos.left }}>
                    <div className={styles.pinPulse} />
                    <div className={styles.pinDot} />
                    <div className={styles.pinLabel}>{city.city_name}: {city.live_projects}</div>
                  </div>
                )
              })}
            </div>
            <style>{`@keyframes ping { 75%,100%{transform:scale(3.5);opacity:0} }`}</style>
          </div>
        </div>
      </section>

      {/* ── Services Grid ── */}
      <section id="about" className={styles.services}>
        <div className={styles.servicesInner}>
          <div className={styles.sectionHd}>
            <h2 className={styles.sectionTitle}>{t.services_title}</h2>
            <div className={styles.sectionUnderline} />
          </div>
          <div className={styles.serviceCards}>
            {[
              { color: '#2563eb', bg: theme === 'dark' ? 'rgba(37,99,235,0.12)' : '#eff6ff', icon: '📄', titleKey: 's1_title', descKey: 's1_desc', linkKey: 's1_link' },
              { color: '#16a34a', bg: theme === 'dark' ? 'rgba(22,163,74,0.12)' : '#f0fdf4', icon: '💬', titleKey: 's2_title', descKey: 's2_desc', linkKey: 's2_link' },
              { color: '#f97316', bg: theme === 'dark' ? 'rgba(249,115,22,0.12)' : '#fff7ed', icon: '⭐', titleKey: 's3_title', descKey: 's3_desc', linkKey: 's3_link' },
            ].map(s => (
              <div key={s.titleKey} className={styles.serviceCard} style={{ borderTopColor: s.color }}>
                <div className={styles.serviceIcon} style={{ background: s.bg, color: s.color }}>{s.icon}</div>
                <h3 className={styles.serviceTitle}>{t[s.titleKey]}</h3>
                <p className={styles.serviceDesc}>{t[s.descKey]}</p>
                <Link to="/login" className={styles.serviceLink} style={{ color: s.color }}>{t[s.linkKey]}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" alt="Emblem" className={styles.footerEmblem} />
            <h4 className={styles.footerBrandTitle}>{t.title}</h4>
            <p className={styles.footerBrandDesc}>{t.footer_desc}</p>
            <div className={styles.footerBadges}>
              <span className={styles.footBadge}>🇮🇳 Made in India</span>
              <span className={styles.footBadge}>🔓 Open Data</span>
              <span className={styles.footBadge}>🤖 AI Powered</span>
            </div>
          </div>
          <div className={styles.footerCol}>
            <h4 className={styles.footerColTitle}>{t.imp_links}</h4>
            {[t.pmo, t.digital_india, t.mygov, t.nic].map(l => (
              <a key={l} href="#" className={styles.footerLink}>{l}</a>
            ))}
          </div>
          <div className={styles.footerCol}>
            <h4 className={styles.footerColTitle}>{t.platform}</h4>
            {[t.public_dash, t.fund_flow, t.scheme_analytics, t.ai_alert_centre, t.project_map].map(l => (
              <a key={l} href="#" className={styles.footerLink}>{l}</a>
            ))}
          </div>
          <div className={styles.footerCol}>
            <h4 className={styles.footerColTitle}>{t.help}</h4>
            {[t.contact_nodal, t.toll_free, t.web_info, t.terms].map(l => (
              <a key={l} href="#" className={styles.footerLink}>{l}</a>
            ))}
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>{t.copyright}<br />{t.copyright2}</p>
          <div className={styles.footerBottomLinks}>
            {['Privacy', 'Terms', 'Accessibility', 'Sitemap'].map(l => (
              <a key={l} href="#" className={styles.footerBottomLink}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}