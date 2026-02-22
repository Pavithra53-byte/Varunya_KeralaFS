// Keyword-based chatbot "VARUNYA" using real Open-Meteo data for Wayanad
// Supports 11 Indian languages + English
import { type WeatherData, classifyRainfall, computeDaySummaries } from "./api";

export type Lang = "en" | "ml" | "hi" | "ta" | "te" | "kn" | "mr" | "or" | "bn" | "as" | "pa";

interface LangStrings {
  greeting: string;
  farewell: string;
  thanks: string;
  sorry: string;
  encouragement: string;
  helpIntro: string;
  helpItems: string[];
  noRisk: string;
  floodRisk: string;
  currentWeather: string;
  rainfallOutlook: string;
  tempTrend: string;
  askRephrase: string;
  locationLabel: string;
  youreWelcome: string;
  compliment: string;
  happy: string;
  frustrated: string;
  bored: string;
  please: string;
  loveIt: string;
  whoAreYou: string;
}

const strings: Record<Lang, LangStrings> = {
  en: {
    greeting: "Hello! I'm **VARUNYA** 🌿, your Wayanad climate assistant. Ask me about temperature, rainfall, flood risk, or weather forecasts!",
    farewell: "Take care! Stay safe and keep an eye on Wayanad's weather. See you soon! 👋🌿",
    thanks: "You're welcome! 😊 I'm always here to help you stay informed about Wayanad's weather.",
    sorry: "No worries at all! 💚 Just ask me about Wayanad's weather whenever you're ready.",
    encouragement: "Great question! Let me check the latest data for Wayanad... 🌿",
    helpIntro: "I can help you with:",
    helpItems: ["Current weather conditions", "Temperature trends", "Rainfall outlook", "Flood risk assessment", "Humidity & wind info"],
    noRisk: "Based on current forecasts, there is **no significant flood risk** for Wayanad in the next 5 days. 💚",
    floodRisk: "⚠️ **Potential flood risk** detected for Wayanad.",
    currentWeather: "Current weather in **Wayanad, Kerala**:",
    rainfallOutlook: "**Rainfall outlook** for Wayanad:",
    tempTrend: "**Temperature trend** for Wayanad:",
    askRephrase: "I'd love to help! Ask about **temperature**, **rainfall**, **flood risk**, **humidity**, or **wind** in Wayanad.",
    locationLabel: "Wayanad",
    youreWelcome: "Anytime! 🌟 I'm happy to help. Feel free to ask me anything about Wayanad's weather!",
    compliment: "Thank you so much! 🌟 That really means a lot! I'll keep doing my best to help you with Wayanad's climate info.",
    happy: "That's wonderful to hear! 😄🌿 I'm glad you're in good spirits! Want to check today's weather in Wayanad?",
    frustrated: "I'm sorry you're feeling that way. 💚 Let me try to help — what would you like to know about Wayanad's weather?",
    bored: "Let's make things interesting! 🌈 Did you know Wayanad gets over 3000mm of rainfall yearly? Ask me anything!",
    please: "Of course! 😊 I'm happy to help. What would you like to know about Wayanad's weather?",
    loveIt: "I love helping you too! 💚🌿 Wayanad's weather is always an exciting topic. What else can I tell you?",
    whoAreYou: "I'm **VARUNYA** 🌿 — your friendly Wayanad climate assistant! I can tell you about temperature, rainfall, flood risk, humidity, and wind. How can I help?",
  },
  ml: {
    greeting: "നമസ്കാരം! ഞാൻ **വരുണ്യ** 🌿, വയനാടിന്റെ കാലാവസ്ഥാ സഹായിയാണ്. താപനില, മഴ, വെള്ളപ്പൊക്ക സാധ്യത എന്നിവ ചോദിക്കൂ!",
    farewell: "ശുഭയാത്ര! വയനാട്ടിലെ കാലാവസ്ഥ ശ്രദ്ധിക്കുക. വീണ്ടും കാണാം! 👋🌿",
    thanks: "സ്വാഗതം! 😊 വയനാടിന്റെ കാലാവസ്ഥ അറിയാൻ ഞാൻ ഇവിടെയുണ്ട്!",
    sorry: "കുഴപ്പമില്ല! 💚 ചോദിക്കൂ, ഞാൻ സഹായിക്കാം.",
    encouragement: "നല്ല ചോദ്യം! ഡാറ്റ പരിശോധിക്കട്ടെ... 🌿",
    helpIntro: "എനിക്ക് ഇവയിൽ സഹായിക്കാം:",
    helpItems: ["നിലവിലെ കാലാവസ്ഥ", "താപനില പ്രവണതകൾ", "മഴ സാധ്യത", "വെള്ളപ്പൊക്ക സാധ്യത", "ഈർപ്പം, കാറ്റ്"],
    noRisk: "വയനാട്ടിൽ അടുത്ത 5 ദിവസത്തിനുള്ളിൽ **കാര്യമായ വെള്ളപ്പൊക്ക സാധ്യതയില്ല**. 💚",
    floodRisk: "⚠️ വയനാട്ടിൽ **വെള്ളപ്പൊക്ക സാധ്യത** കണ്ടെത്തി.",
    currentWeather: "**വയനാട്ടിലെ** നിലവിലെ കാലാവസ്ഥ:",
    rainfallOutlook: "അടുത്ത 5 ദിവസത്തെ **മഴ സാധ്യത**:",
    tempTrend: "**താപനില പ്രവണത** - വയനാട്:",
    askRephrase: "**താപനില**, **മഴ**, **വെള്ളപ്പൊക്കം** എന്നിവ ചോദിക്കൂ.",
    locationLabel: "വയനാട്",
    youreWelcome: "എപ്പോഴും! 🌟 സഹായിക്കാൻ സന്തോഷം! വയനാടിന്റെ കാലാവസ്ഥ ചോദിക്കൂ!",
    compliment: "വളരെ നന്ദി! 🌟 അത് കേൾക്കാൻ സന്തോഷം! വയനാട് കാലാവസ്ഥയെക്കുറിച്ച് ചോദിക്കൂ.",
    happy: "സന്തോഷം! 😄🌿 ഇന്നത്തെ വയനാട് കാലാവസ്ഥ അറിയണോ?",
    frustrated: "വിഷമിക്കേണ്ട! 💚 ഞാൻ സഹായിക്കാം. എന്താണ് അറിയേണ്ടത്?",
    bored: "രസകരമാക്കാം! 🌈 വയനാട്ടിൽ വർഷം 3000mm-ലധികം മഴ ലഭിക്കും! ചോദിക്കൂ!",
    please: "തീർച്ചയായും! 😊 സഹായിക്കാൻ സന്തോഷം. എന്താണ് അറിയേണ്ടത്?",
    loveIt: "എനിക്കും ഇഷ്ടമാണ്! 💚🌿 വയനാടിന്റെ കാലാവസ്ഥ എന്നും രസകരമാണ്!",
    whoAreYou: "ഞാൻ **വരുണ്യ** 🌿 — വയനാടിന്റെ കാലാവസ്ഥാ സഹായി! താപനില, മഴ, വെള്ളപ്പൊക്കം എന്നിവ ചോദിക്കൂ.",
  },
  hi: {
    greeting: "नमस्ते! मैं **वरुण्या** 🌿, वायनाड की जलवायु सहायक। तापमान, बारिश, बाढ़ जोखिम के बारे में पूछें!",
    farewell: "अपना ख्याल रखें! वायनाड के मौसम पर नज़र रखें। फिर मिलेंगे! 👋🌿",
    thanks: "आपका स्वागत है! 😊 मैं हमेशा यहाँ हूँ!",
    sorry: "कोई बात नहीं! 💚 पूछिए, मैं मदद के लिए तैयार हूँ।",
    encouragement: "बहुत अच्छा सवाल! डेटा देखता हूँ... 🌿",
    helpIntro: "मैं इनमें मदद कर सकता हूँ:",
    helpItems: ["मौजूदा मौसम", "तापमान रुझान", "बारिश की संभावना", "बाढ़ जोखिम", "नमी और हवा"],
    noRisk: "वायनाड में अगले 5 दिनों में **बाढ़ का कोई बड़ा खतरा नहीं** है। 💚",
    floodRisk: "⚠️ वायनाड में **बाढ़ का खतरा** पाया गया।",
    currentWeather: "**वायनाड, केरल** का मौजूदा मौसम:",
    rainfallOutlook: "अगले 5 दिनों की **बारिश की संभावना**:",
    tempTrend: "**तापमान रुझान** - वायनाड:",
    askRephrase: "**तापमान**, **बारिश**, **बाढ़** के बारे में पूछें।",
    locationLabel: "वायनाड",
    youreWelcome: "कभी भी! 🌟 मदद करके खुशी हुई! वायनाड मौसम के बारे में पूछें!",
    compliment: "बहुत शुक्रिया! 🌟 सुनकर अच्छा लगा! और पूछिए!",
    happy: "यह सुनकर खुशी हुई! 😄🌿 वायनाड का आज का मौसम जानना चाहेंगे?",
    frustrated: "परेशान मत होइए! 💚 मैं मदद करूँगा। क्या जानना चाहते हैं?",
    bored: "चलिए कुछ रोचक बात करते हैं! 🌈 वायनाड में सालाना 3000mm से ज़्यादा बारिश होती है! पूछिए!",
    please: "बिल्कुल! 😊 मदद करके खुशी होगी। क्या जानना चाहते हैं?",
    loveIt: "मुझे भी! 💚🌿 वायनाड का मौसम हमेशा दिलचस्प होता है!",
    whoAreYou: "मैं **वरुण्या** 🌿 — वायनाड की जलवायु सहायक! तापमान, बारिश, बाढ़ के बारे में पूछें।",
  },
  ta: {
    greeting: "வணக்கம்! நான் **வருண்யா** 🌿, வயநாடு காலநிலை உதவியாளர். வெப்பநிலை, மழை, வெள்ள ஆபத்து பற்றி கேளுங்கள்!",
    farewell: "கவனமாக இருங்கள்! மீண்டும் சந்திப்போம்! 👋🌿",
    thanks: "நன்றி! 😊 எப்போதும் இங்கே இருக்கிறேன்!",
    sorry: "பரவாயில்லை! 💚 கேளுங்கள், உதவ தயாராக இருக்கிறேன்.",
    encouragement: "நல்ல கேள்வி! தரவை சரிபார்க்கிறேன்... 🌿",
    helpIntro: "இவற்றில் உதவ முடியும்:",
    helpItems: ["வயநாடு நிலைமை", "வெப்பநிலை போக்குகள்", "மழை வாய்ப்பு", "வெள்ள ஆபத்து", "ஈரப்பதம், காற்று"],
    noRisk: "வயநாடில் அடுத்த 5 நாட்களில் **வெள்ள ஆபத்து இல்லை**. 💚",
    floodRisk: "⚠️ வயநாடில் **வெள்ள ஆபத்து** கண்டறியப்பட்டது.",
    currentWeather: "**வயநாடு** தற்போதைய வானிலை:",
    rainfallOutlook: "அடுத்த 5 நாட்கள் **மழை வாய்ப்பு**:",
    tempTrend: "**வெப்பநிலை போக்கு** - வயநாடு:",
    askRephrase: "**வெப்பநிலை**, **மழை**, **வெள்ளம்** பற்றி கேளுங்கள்.",
    locationLabel: "வயநாடு",
    youreWelcome: "எப்போதும்! 🌟 உதவ மகிழ்ச்சி! வயநாடு வானிலை பற்றி கேளுங்கள்!",
    compliment: "மிக்க நன்றி! 🌟 கேட்க மகிழ்ச்சி! மேலும் கேளுங்கள்!",
    happy: "மகிழ்ச்சி! 😄🌿 இன்றைய வயநாடு வானிலை அறிய வேண்டுமா?",
    frustrated: "கவலைப்படாதீர்கள்! 💚 உதவ தயாராக இருக்கிறேன். என்ன தெரிய வேண்டும்?",
    bored: "சுவாரஸ்யமாக்குவோம்! 🌈 வயநாடில் ஆண்டுக்கு 3000mm மழை! கேளுங்கள்!",
    please: "நிச்சயமாக! 😊 உதவ மகிழ்ச்சி. என்ன தெரிய வேண்டும்?",
    loveIt: "எனக்கும் பிடிக்கும்! 💚🌿 வயநாடு வானிலை எப்போதும் சுவாரஸ்யம்!",
    whoAreYou: "நான் **வருண்யா** 🌿 — வயநாடு காலநிலை உதவியாளர்! வெப்பநிலை, மழை, வெள்ளம் பற்றி கேளுங்கள்.",
  },
  te: {
    greeting: "నమస్కారం! నేను **వరుణ్య** 🌿, వయనాడ్ వాతావరణ సహాయకురాలిని. ఉష్ణోగ్రత, వర్షం, వరద ప్రమాదం గురించి అడగండి!",
    farewell: "జాగ్రత్తగా ఉండండి! వయనాడ్ వాతావరణాన్ని గమనించండి. మళ్ళీ కలుద్దాం! 👋🌿",
    thanks: "ధన్యవాదాలు! 😊 ఎప్పుడూ ఇక్కడే ఉంటాను!",
    sorry: "ఫరవాలేదు! 💚 అడగండి, సహాయం చేస్తాను.",
    encouragement: "మంచి ప్రశ్న! డేటా చూస్తాను... 🌿",
    helpIntro: "నేను వీటిలో సహాయం చేయగలను:",
    helpItems: ["ప్రస్తుత వాతావరణం", "ఉష్ణోగ్రత ధోరణులు", "వర్షపాతం", "వరద ప్రమాదం", "తేమ & గాలి"],
    noRisk: "వయనాడ్‌లో రాబోయే 5 రోజుల్లో **వరద ప్రమాదం లేదు**. 💚",
    floodRisk: "⚠️ వయనాడ్‌లో **వరద ప్రమాదం** గుర్తించబడింది.",
    currentWeather: "**వయనాడ్** ప్రస్తుత వాతావరణం:",
    rainfallOutlook: "రాబోయే 5 రోజుల **వర్షపాతం**:",
    tempTrend: "**ఉష్ణోగ్రత ధోరణి** - వయనాడ్:",
    askRephrase: "**ఉష్ణోగ్రత**, **వర్షం**, **వరదలు** గురించి అడగండి.",
    locationLabel: "వయనాడ్",
    youreWelcome: "ఎప్పుడైనా! 🌟 సహాయం చేయడం సంతోషం! వయనాడ్ వాతావరణం అడగండి!",
    compliment: "చాలా ధన్యవాదాలు! 🌟 వినడం ఆనందం! మరింత అడగండి!",
    happy: "ఆనందం! 😄🌿 వయనాడ్ ఈ రోజు వాతావరణం తెలుసుకోవాలా?",
    frustrated: "ఆందోళన వద్దు! 💚 సహాయం చేస్తాను. ఏమి తెలుసుకోవాలి?",
    bored: "ఆసక్తికరంగా చేద్దాం! 🌈 వయనాడ్‌లో సంవత్సరానికి 3000mm వర్షం! అడగండి!",
    please: "తప్పకుండా! 😊 సహాయం చేయడం సంతోషం. ఏమి తెలుసుకోవాలి?",
    loveIt: "నాకూ ఇష్టం! 💚🌿 వయనాడ్ వాతావరణం ఎప్పుడూ ఆసక్తికరం!",
    whoAreYou: "నేను **వరుణ్య** 🌿 — వయనాడ్ వాతావరణ సహాయకురాలిని! ఉష్ణోగ్రత, వర్షం, వరదలు అడగండి.",
  },
  kn: {
    greeting: "ನಮಸ್ಕಾರ! ನಾನು **ವರುಣ್ಯ** 🌿, ವಯನಾಡ್ ಹವಾಮಾನ ಸಹಾಯಕಿ. ತಾಪಮಾನ, ಮಳೆ, ಪ್ರವಾಹ ಅಪಾಯ ಕೇಳಿ!",
    farewell: "ಜಾಗ್ರತೆ! ವಯನಾಡ್ ಹವಾಮಾನ ಗಮನಿಸಿ. ಮತ್ತೆ ಸಿಗೋಣ! 👋🌿",
    thanks: "ಧನ್ಯವಾದ! 😊 ಯಾವಾಗಲೂ ಇಲ್ಲಿದ್ದೇನೆ!",
    sorry: "ಪರವಾಗಿಲ್ಲ! 💚 ಕೇಳಿ, ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.",
    encouragement: "ಒಳ್ಳೆಯ ಪ್ರಶ್ನೆ! ಡೇಟಾ ನೋಡುತ್ತೇನೆ... 🌿",
    helpIntro: "ನಾನು ಇವುಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ:",
    helpItems: ["ಪ್ರಸ್ತುತ ಹವಾಮಾನ", "ತಾಪಮಾನ ಪ್ರವೃತ್ತಿ", "ಮಳೆ ಸಾಧ್ಯತೆ", "ಪ್ರವಾಹ ಅಪಾಯ", "ತೇವಾಂಶ & ಗಾಳಿ"],
    noRisk: "ವಯನಾಡ್‌ನಲ್ಲಿ ಮುಂದಿನ 5 ದಿನಗಳಲ್ಲಿ **ಪ್ರವಾಹ ಅಪಾಯವಿಲ್ಲ**. 💚",
    floodRisk: "⚠️ ವಯನಾಡ್‌ನಲ್ಲಿ **ಪ್ರವಾಹ ಅಪಾಯ** ಕಂಡುಬಂದಿದೆ.",
    currentWeather: "**ವಯನಾಡ್** ಪ್ರಸ್ತುತ ಹವಾಮಾನ:",
    rainfallOutlook: "ಮುಂದಿನ 5 ದಿನಗಳ **ಮಳೆ ಸಾಧ್ಯತೆ**:",
    tempTrend: "**ತಾಪಮಾನ ಪ್ರವೃತ್ತಿ** - ವಯನಾಡ್:",
    askRephrase: "**ತಾಪಮಾನ**, **ಮಳೆ**, **ಪ್ರವಾಹ** ಕೇಳಿ.",
    locationLabel: "ವಯನಾಡ್",
    youreWelcome: "ಯಾವಾಗಲೂ! 🌟 ಸಹಾಯ ಮಾಡಲು ಸಂತೋಷ! ವಯನಾಡ್ ಹವಾಮಾನ ಕೇಳಿ!",
    compliment: "ತುಂಬಾ ಧನ್ಯವಾದ! 🌟 ಕೇಳಲು ಸಂತೋಷ! ಇನ್ನೂ ಕೇಳಿ!",
    happy: "ಸಂತೋಷ! 😄🌿 ಇಂದಿನ ವಯನಾಡ್ ಹವಾಮಾನ ತಿಳಿಯಬೇಕೇ?",
    frustrated: "ಚಿಂತಿಸಬೇಡಿ! 💚 ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಏನು ತಿಳಿಯಬೇಕು?",
    bored: "ಆಸಕ್ತಿಕರವಾಗಿಸೋಣ! 🌈 ವಯನಾಡ್‌ನಲ್ಲಿ ವರ್ಷಕ್ಕೆ 3000mm ಮಳೆ! ಕೇಳಿ!",
    please: "ಖಂಡಿತ! 😊 ಸಹಾಯ ಮಾಡಲು ಸಂತೋಷ. ಏನು ತಿಳಿಯಬೇಕು?",
    loveIt: "ನನಗೂ ಇಷ್ಟ! 💚🌿 ವಯನಾಡ್ ಹವಾಮಾನ ಯಾವಾಗಲೂ ಆಸಕ್ತಿಕರ!",
    whoAreYou: "ನಾನು **ವರುಣ್ಯ** 🌿 — ವಯನಾಡ್ ಹವಾಮಾನ ಸಹಾಯಕಿ! ತಾಪಮಾನ, ಮಳೆ, ಪ್ರವಾಹ ಕೇಳಿ.",
  },
  mr: {
    greeting: "नमस्कार! मी **वरुण्या** 🌿, वायनाडची हवामान सहाय्यक. तापमान, पाऊस, पूर धोका याबद्दल विचारा!",
    farewell: "काळजी घ्या! वायनाडच्या हवामानावर लक्ष ठेवा. पुन्हा भेटू! 👋🌿",
    thanks: "स्वागत आहे! 😊 मी नेहमी इथे आहे!",
    sorry: "काही हरकत नाही! 💚 विचारा, मी मदत करतो.",
    encouragement: "छान प्रश्न! डेटा तपासतो... 🌿",
    helpIntro: "मी यात मदत करू शकतो:",
    helpItems: ["सध्याचे हवामान", "तापमान कल", "पावसाची शक्यता", "पूर धोका", "आर्द्रता आणि वारा"],
    noRisk: "वायनाडमध्ये पुढील 5 दिवसांत **पुराचा मोठा धोका नाही**. 💚",
    floodRisk: "⚠️ वायनाडमध्ये **पुराचा धोका** आढळला.",
    currentWeather: "**वायनाड** सध्याचे हवामान:",
    rainfallOutlook: "पुढील 5 दिवसांचा **पाऊस अंदाज**:",
    tempTrend: "**तापमान कल** - वायनाड:",
    askRephrase: "**तापमान**, **पाऊस**, **पूर** याबद्दल विचारा.",
    locationLabel: "वायनाड",
    youreWelcome: "कधीही! 🌟 मदत करायला आनंद! वायनाड हवामान विचारा!",
    compliment: "खूप धन्यवाद! 🌟 ऐकून आनंद झाला! आणखी विचारा!",
    happy: "आनंद! 😄🌿 आजचे वायनाड हवामान जाणून घ्यायचे?",
    frustrated: "काळजी करू नका! 💚 मदत करतो. काय जाणून घ्यायचे?",
    bored: "रंजक करूया! 🌈 वायनाडला वर्षाला 3000mm पेक्षा जास्त पाऊस! विचारा!",
    please: "नक्कीच! 😊 मदत करायला आनंद. काय जाणून घ्यायचे?",
    loveIt: "मलाही आवडते! 💚🌿 वायनाड हवामान नेहमी रंजक!",
    whoAreYou: "मी **वरुण्या** 🌿 — वायनाडची हवामान सहाय्यक! तापमान, पाऊस, पूर विचारा.",
  },
  or: {
    greeting: "ନମସ୍କାର! ମୁଁ **ବରୁଣ୍ୟା** 🌿, ୱାୟନାଡ ପାଣିପାଗ ସହାୟକ। ତାପମାତ୍ରା, ବର୍ଷା, ବନ୍ୟା ବିପଦ ବିଷୟରେ ପଚାରନ୍ତୁ!",
    farewell: "ଯତ୍ନ ନିଅନ୍ତୁ! ୱାୟନାଡ ପାଣିପାଗ ଉପରେ ନଜର ରଖନ୍ତୁ। ପୁଣି ଭେଟିବା! 👋🌿",
    thanks: "ସ୍ୱାଗତ! 😊 ମୁଁ ସବୁବେଳେ ଏଠାରେ ଅଛି!",
    sorry: "କିଛି ନାହିଁ! 💚 ପଚାରନ୍ତୁ, ସାହାଯ୍ୟ କରିବି.",
    encouragement: "ଭଲ ପ୍ରଶ୍ନ! ଡାଟା ଦେଖୁଛି... 🌿",
    helpIntro: "ମୁଁ ଏଥିରେ ସାହାଯ୍ୟ କରିପାରେ:",
    helpItems: ["ବର୍ତ୍ତମାନ ପାଣିପାଗ", "ତାପମାତ୍ରା ଧାରା", "ବର୍ଷା ସମ୍ଭାବନା", "ବନ୍ୟା ବିପଦ", "ଆର୍ଦ୍ରତା ଓ ପବନ"],
    noRisk: "ୱାୟନାଡରେ ଆଗାମୀ 5 ଦିନରେ **ବନ୍ୟା ବିପଦ ନାହିଁ**. 💚",
    floodRisk: "⚠️ ୱାୟନାଡରେ **ବନ୍ୟା ବିପଦ** ଚିହ୍ନଟ.",
    currentWeather: "**ୱାୟନାଡ** ବର୍ତ୍ତମାନ ପାଣିପାଗ:",
    rainfallOutlook: "ଆଗାମୀ 5 ଦିନର **ବର୍ଷା ସମ୍ଭାବନା**:",
    tempTrend: "**ତାପମାତ୍ରା ଧାରା** - ୱାୟନାଡ:",
    askRephrase: "**ତାପମାତ୍ରା**, **ବର୍ଷା**, **ବନ୍ୟା** ବିଷୟରେ ପଚାରନ୍ତୁ.",
    locationLabel: "ୱାୟନାଡ",
    youreWelcome: "ସବୁବେଳେ! 🌟 ସାହାଯ୍ୟ କରି ଖୁସି! ୱାୟନାଡ ପାଣିପାଗ ପଚାରନ୍ତୁ!",
    compliment: "ବହୁତ ଧନ୍ୟବାଦ! 🌟 ଶୁଣି ଖୁସି ଲାଗିଲା! ଆହୁରି ପଚାରନ୍ତୁ!",
    happy: "ଖୁସି! 😄🌿 ଆଜିର ୱାୟନାଡ ପାଣିପାଗ ଜାଣିବେ?",
    frustrated: "ଚିନ୍ତା କରନ୍ତୁ ନାହିଁ! 💚 ସାହାଯ୍ୟ କରିବି। କ'ଣ ଜାଣିବେ?",
    bored: "ରୋଚକ କରିବା! 🌈 ୱାୟନାଡରେ ବର୍ଷକୁ 3000mm ବର୍ଷା! ପଚାରନ୍ତୁ!",
    please: "ନିଶ୍ଚୟ! 😊 ସାହାଯ୍ୟ କରି ଖୁସି। କ'ଣ ଜାଣିବେ?",
    loveIt: "ମୋର ମଧ୍ୟ ଭଲ ଲାଗେ! 💚🌿 ୱାୟନାଡ ପାଣିପାଗ ସବୁବେଳେ ରୋଚକ!",
    whoAreYou: "ମୁଁ **ବରୁଣ୍ୟା** 🌿 — ୱାୟନାଡ ପାଣିପାଗ ସହାୟକ! ତାପମାତ୍ରା, ବର୍ଷା, ବନ୍ୟା ପଚାରନ୍ତୁ.",
  },
  bn: {
    greeting: "নমস্কার! আমি **বরুণ্যা** 🌿, ওয়ায়নাড জলবায়ু সহায়ক। তাপমাত্রা, বৃষ্টি, বন্যা ঝুঁকি সম্পর্কে জিজ্ঞাসা করুন!",
    farewell: "যত্ন নিন! ওয়ায়নাড আবহাওয়ায় নজর রাখুন। আবার দেখা হবে! 👋🌿",
    thanks: "স্বাগত! 😊 আমি সবসময় এখানে আছি!",
    sorry: "কোনো সমস্যা নেই! 💚 জিজ্ঞাসা করুন, সাহায্য করব.",
    encouragement: "চমৎকার প্রশ্ন! ডেটা দেখছি... 🌿",
    helpIntro: "আমি এগুলোতে সাহায্য করতে পারি:",
    helpItems: ["বর্তমান আবহাওয়া", "তাপমাত্রা প্রবণতা", "বৃষ্টির সম্ভাবনা", "বন্যা ঝুঁকি", "আর্দ্রতা ও বাতাস"],
    noRisk: "ওয়ায়নাডে আগামী 5 দিনে **বন্যার ঝুঁকি নেই**. 💚",
    floodRisk: "⚠️ ওয়ায়নাডে **বন্যার ঝুঁকি** শনাক্ত.",
    currentWeather: "**ওয়ায়নাড** বর্তমান আবহাওয়া:",
    rainfallOutlook: "আগামী 5 দিনের **বৃষ্টির সম্ভাবনা**:",
    tempTrend: "**তাপমাত্রা প্রবণতা** - ওয়ায়নাড:",
    askRephrase: "**তাপমাত্রা**, **বৃষ্টি**, **বন্যা** সম্পর্কে জিজ্ঞাসা করুন.",
    locationLabel: "ওয়ায়নাড",
    youreWelcome: "সবসময়! 🌟 সাহায্য করে আনন্দ! ওয়ায়নাড আবহাওয়া জিজ্ঞাসা করুন!",
    compliment: "অনেক ধন্যবাদ! 🌟 শুনে ভালো লাগলো! আরও জিজ্ঞাসা করুন!",
    happy: "আনন্দিত! 😄🌿 আজকের ওয়ায়নাড আবহাওয়া জানতে চান?",
    frustrated: "চিন্তা করবেন না! 💚 সাহায্য করব। কী জানতে চান?",
    bored: "মজাদার করি! 🌈 ওয়ায়নাডে বছরে 3000mm বৃষ্টি! জিজ্ঞাসা করুন!",
    please: "অবশ্যই! 😊 সাহায্য করে আনন্দ। কী জানতে চান?",
    loveIt: "আমারও ভালো লাগে! 💚🌿 ওয়ায়নাড আবহাওয়া সবসময় আকর্ষণীয়!",
    whoAreYou: "আমি **বরুণ্যা** 🌿 — ওয়ায়নাড জলবায়ু সহায়ক! তাপমাত্রা, বৃষ্টি, বন্যা জিজ্ঞাসা করুন.",
  },
  as: {
    greeting: "নমস্কাৰ! মই **বৰুণ্যা** 🌿, ৱায়নাড জলবায়ু সহায়ক। তাপমাত্ৰা, বৰষুণ, বানপানী বিপদ সম্পৰ্কে সুধিব পাৰে!",
    farewell: "যত্ন লওক! ৱায়নাড বতৰত চকু ৰাখক। আকৌ লগ পাম! 👋🌿",
    thanks: "স্বাগতম! 😊 মই সদায় ইয়াতে আছোঁ!",
    sorry: "একো সমস্যা নাই! 💚 সুধক, সহায় কৰিম.",
    encouragement: "ভাল প্ৰশ্ন! ডেটা চাওঁ... 🌿",
    helpIntro: "মই এইবোৰত সহায় কৰিব পাৰোঁ:",
    helpItems: ["বৰ্তমান বতৰ", "তাপমাত্ৰা ধাৰা", "বৰষুণৰ সম্ভাৱনা", "বানপানী বিপদ", "আৰ্দ্ৰতা আৰু বতাহ"],
    noRisk: "ৱায়নাডত আগন্তুক 5 দিনত **বানপানীৰ বিপদ নাই**. 💚",
    floodRisk: "⚠️ ৱায়নাডত **বানপানীৰ বিপদ** চিনাক্ত.",
    currentWeather: "**ৱায়নাড** বৰ্তমান বতৰ:",
    rainfallOutlook: "আগন্তুক 5 দিনৰ **বৰষুণৰ সম্ভাৱনা**:",
    tempTrend: "**তাপমাত্ৰা ধাৰা** - ৱায়নাড:",
    askRephrase: "**তাপমাত্ৰা**, **বৰষুণ**, **বানপানী** সম্পৰ্কে সুধক.",
    locationLabel: "ৱায়নাড",
    youreWelcome: "সদায়! 🌟 সহায় কৰি ভাল লাগিল! ৱায়নাড বতৰ সুধক!",
    compliment: "বহুত ধন্যবাদ! 🌟 শুনি ভাল লাগিল! আৰু সুধক!",
    happy: "সুখী! 😄🌿 আজিৰ ৱায়নাড বতৰ জানিব বিচাৰে?",
    frustrated: "চিন্তা নকৰিব! 💚 সহায় কৰিম। কি জানিব বিচাৰে?",
    bored: "আকৰ্ষণীয় কৰোঁ! 🌈 ৱায়নাডত বছৰি 3000mm বৰষুণ! সুধক!",
    please: "নিশ্চয়! 😊 সহায় কৰি ভাল লাগে। কি জানিব বিচাৰে?",
    loveIt: "মোৰো ভাল লাগে! 💚🌿 ৱায়নাড বতৰ সদায় আকৰ্ষণীয়!",
    whoAreYou: "মই **বৰুণ্যা** 🌿 — ৱায়নাড জলবায়ু সহায়ক! তাপমাত্ৰা, বৰষুণ, বানপানী সুধক.",
  },
  pa: {
    greeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ **ਵਰੁਣਯਾ** 🌿, ਵਾਇਨਾਡ ਮੌਸਮ ਸਹਾਇਕ। ਤਾਪਮਾਨ, ਮੀਂਹ, ਹੜ੍ਹ ਖ਼ਤਰੇ ਬਾਰੇ ਪੁੱਛੋ!",
    farewell: "ਖਿਆਲ ਰੱਖੋ! ਵਾਇਨਾਡ ਮੌਸਮ 'ਤੇ ਨਜ਼ਰ ਰੱਖੋ। ਫਿਰ ਮਿਲਾਂਗੇ! 👋🌿",
    thanks: "ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ! 😊 ਮੈਂ ਹਮੇਸ਼ਾ ਇੱਥੇ ਹਾਂ!",
    sorry: "ਕੋਈ ਗੱਲ ਨਹੀਂ! 💚 ਪੁੱਛੋ, ਮਦਦ ਕਰਾਂਗਾ.",
    encouragement: "ਵਧੀਆ ਸਵਾਲ! ਡੇਟਾ ਦੇਖਦਾ ਹਾਂ... 🌿",
    helpIntro: "ਮੈਂ ਇਨ੍ਹਾਂ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ:",
    helpItems: ["ਮੌਜੂਦਾ ਮੌਸਮ", "ਤਾਪਮਾਨ ਰੁਝਾਨ", "ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ", "ਹੜ੍ਹ ਖ਼ਤਰਾ", "ਨਮੀ ਅਤੇ ਹਵਾ"],
    noRisk: "ਵਾਇਨਾਡ ਵਿੱਚ ਅਗਲੇ 5 ਦਿਨਾਂ ਵਿੱਚ **ਹੜ੍ਹ ਦਾ ਕੋਈ ਵੱਡਾ ਖ਼ਤਰਾ ਨਹੀਂ**. 💚",
    floodRisk: "⚠️ ਵਾਇਨਾਡ ਵਿੱਚ **ਹੜ੍ਹ ਦਾ ਖ਼ਤਰਾ** ਮਿਲਿਆ.",
    currentWeather: "**ਵਾਇਨਾਡ** ਮੌਜੂਦਾ ਮੌਸਮ:",
    rainfallOutlook: "ਅਗਲੇ 5 ਦਿਨਾਂ ਦੀ **ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ**:",
    tempTrend: "**ਤਾਪਮਾਨ ਰੁਝਾਨ** - ਵਾਇਨਾਡ:",
    askRephrase: "**ਤਾਪਮਾਨ**, **ਮੀਂਹ**, **ਹੜ੍ਹ** ਬਾਰੇ ਪੁੱਛੋ.",
    locationLabel: "ਵਾਇਨਾਡ",
    youreWelcome: "ਕਦੇ ਵੀ! 🌟 ਮਦਦ ਕਰਕੇ ਖੁਸ਼ੀ! ਵਾਇਨਾਡ ਮੌਸਮ ਪੁੱਛੋ!",
    compliment: "ਬਹੁਤ ਧੰਨਵਾਦ! 🌟 ਸੁਣ ਕੇ ਚੰਗਾ ਲੱਗਿਆ! ਹੋਰ ਪੁੱਛੋ!",
    happy: "ਖੁਸ਼ੀ! 😄🌿 ਅੱਜ ਦਾ ਵਾਇਨਾਡ ਮੌਸਮ ਜਾਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    frustrated: "ਚਿੰਤਾ ਨਾ ਕਰੋ! 💚 ਮਦਦ ਕਰਾਂਗਾ। ਕੀ ਜਾਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    bored: "ਦਿਲਚਸਪ ਬਣਾਈਏ! 🌈 ਵਾਇਨਾਡ ਵਿੱਚ ਸਾਲਾਨਾ 3000mm ਮੀਂਹ! ਪੁੱਛੋ!",
    please: "ਬਿਲਕੁਲ! 😊 ਮਦਦ ਕਰਕੇ ਖੁਸ਼ੀ। ਕੀ ਜਾਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    loveIt: "ਮੈਨੂੰ ਵੀ ਪਸੰਦ! 💚🌿 ਵਾਇਨਾਡ ਮੌਸਮ ਹਮੇਸ਼ਾ ਦਿਲਚਸਪ!",
    whoAreYou: "ਮੈਂ **ਵਰੁਣਯਾ** 🌿 — ਵਾਇਨਾਡ ਮੌਸਮ ਸਹਾਇਕ! ਤਾਪਮਾਨ, ਮੀਂਹ, ਹੜ੍ਹ ਪੁੱਛੋ.",
  },
};

function detectLanguage(input: string): Lang {
  if (/[\u0D00-\u0D7F]/.test(input)) return "ml";
  if (/[\u0C00-\u0C7F]/.test(input)) return "te";
  if (/[\u0C80-\u0CFF]/.test(input)) return "kn";
  if (/[\u0B80-\u0BFF]/.test(input)) return "ta";
  if (/[\u0B00-\u0B7F]/.test(input)) return "or";
  if (/[\u0980-\u09FF]/.test(input)) {
    // Distinguish Bengali vs Assamese (Assamese has unique chars like ৰ ৱ)
    if (/[\u09F0\u09F1]/.test(input)) return "as";
    return "bn";
  }
  if (/[\u0A00-\u0A7F]/.test(input)) return "pa";
  if (/[\u0900-\u097F]/.test(input)) {
    // Distinguish Hindi vs Marathi heuristically
    if (/आहे|करतो|करते|नाही|विचारा/.test(input)) return "mr";
    return "hi";
  }
  return "en";
}

export function generateResponse(input: string, data: WeatherData, forceLang?: Lang): string {
  const q = input.toLowerCase().trim();
  const lang = forceLang || detectLanguage(input);
  const s = strings[lang];
  const current = data.current;
  const summaries = computeDaySummaries(data);
  const tomorrow = summaries[1];
  const next5 = summaries.slice(1, 6);

  // --- Emotional / social responses ---
  if (q.match(/\b(thank|thanks|thank you|thanku|thx|ty)\b/) || /നന്ദി|நன்றி|धन्यवाद|शुक्रिया|ధన్యవాదాలు|ಧನ್ಯವಾದ|ধন্যবাদ|ଧନ୍ୟବାଦ|ਧੰਨਵਾਦ/.test(input)) {
    return s.thanks;
  }

  if (q.match(/\b(bye|goodbye|see you|good night|take care|cya|later)\b/) || /വിട|போறேன்|अलविदा|వీడ్కోలు|ವಿದಾಯ|বিদায়|ବିଦାୟ|ਅਲਵਿਦਾ/.test(input)) {
    return s.farewell;
  }

  if (q.match(/\b(sorry|apolog|my bad|oops)\b/) || /ക്ഷമിക്കുക|மன்னிக்கவும்|माफ|క్షమించండి|ಕ್ಷಮಿಸಿ|দুঃখিত|କ୍ଷମା|ਮੁਆਫ਼/.test(input)) {
    return s.sorry;
  }

  if (q.match(/\b(how are you|how r u|whats up|wassup|sup)\b/) || /സുഖമാണോ|எப்படி|कैसे हो|ఎలా ఉన్నారు|ಹೇಗಿದ್ದೀರಿ|কেমন আছ|କେମିତି|ਕਿਵੇਂ ਹੋ/.test(input)) {
    return lang === "en"
      ? `I'm doing great, thanks for asking! 😊 It's **${current.temperature_2m}°C** in Wayanad right now. How can I help?`
      : `${s.encouragement} ${s.locationLabel}: ${current.temperature_2m}°C 🌡️`;
  }

  if (q.match(/\b(good morning|good evening|good afternoon|morning|evening)\b/) || /സുപ്രഭാതം|காலை வணக்கம்|सुप्रभात|శుభోదయం|ಶುಭೋದಯ|সুপ্ৰভাত|ସୁପ୍ରଭାତ|ਸ਼ੁਭ ਸਵੇਰ/.test(input)) {
    const hour = new Date().getHours();
    const timeGreeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    return lang === "en"
      ? `${timeGreeting}! 🌅 It's **${current.temperature_2m}°C** in Wayanad. What would you like to know?`
      : s.greeting;
  }

  if (q.match(/\b(great|awesome|amazing|wonderful|excellent|nice|cool|good job|well done|fantastic|brilliant|superb)\b/) || /കൊള്ളാം|நல்லா|बहुत अच्छा|బాగుంది|ಚೆನ್ನಾಗಿದೆ|দারুণ|ବହୁତ ଭଲ|ਬਹੁਤ ਵਧੀਆ|छान/.test(input)) {
    return s.compliment;
  }

  if (q.match(/\b(you'?re welcome|no problem|no worries|don'?t mention|my pleasure)\b/) || /സ്വാഗതം|நன்றி வேண்டாம்|कोई बात नहीं|పర్వాలేదు|ಪರವಾಗಿಲ್ಲ|কিছু না|କିଛି ନୁହେଁ|ਕੋਈ ਗੱਲ ਨਹੀਂ/.test(input)) {
    return s.youreWelcome;
  }

  if (q.match(/\b(who are you|what are you|your name|what is varunya|tell me about you|introduce yourself)\b/) || /നീ ആരാണ്|நீ யாரு|तुम कौन हो|నువ్వు ఎవరు|ನೀವು ಯಾರು|তুমি কে|ତୁମେ କିଏ|ਤੁਸੀਂ ਕੌਣ ਹੋ/.test(input)) {
    return s.whoAreYou;
  }

  if (q.match(/\b(i love|love it|love this|love you|i like you|you'?re the best|you rock)\b/) || /ഇഷ്ടമാണ്|பிடிக்கும்|पसंद|ఇష్టం|ಇಷ್ಟ|ভালোবাসি|ଭଲ ପାଏ|ਪਸੰਦ/.test(input)) {
    return s.loveIt;
  }

  if (q.match(/\b(please|pls|plz|kindly|request)\b/) && q.length < 30) {
    return s.please;
  }

  if (q.match(/\b(happy|glad|joyful|excited|delighted|feeling good|i'?m good)\b/) || /സന്തോഷം|மகிழ்ச்சி|खुश|సంతోషం|ಸಂತೋಷ|খুশি|ଖୁସି|ਖੁਸ਼/.test(input)) {
    return s.happy;
  }

  if (q.match(/\b(frustrated|annoyed|irritated|angry|mad|hate|ugh|argh)\b/) || /ദേഷ്യം|கோபம்|गुस्सा|కోపం|ಕೋಪ|রাগ|କୋପ|ਗੁੱਸਾ/.test(input)) {
    return s.frustrated;
  }

  if (q.match(/\b(bored|boring|nothing to do|entertain|fun fact)\b/) || /വിരസം|சலிப்பு|बोरियत|విసుగు|ಬೋರ್|একঘেয়ে|ବିରକ୍ତ|ਬੋਰ/.test(input)) {
    return s.bored;
  }

  if (q.match(/\b(worried|scared|anxious|nervous|afraid|sad|upset|concerned)\b/) || /പേടി|பயம்|चिंता|భయం|ಭಯ|ভয়|ଭୟ|ਚਿੰਤਾ/.test(input)) {
    const riskDays = next5.filter(d => d.totalPrecip > 30);
    if (riskDays.length > 0) {
      return lang === "en"
        ? "I understand your concern. 💚 There is some rainfall expected, but staying informed is the best thing. I'm here to help!"
        : `${s.encouragement} 💚`;
    }
    return lang === "en"
      ? "I understand. 💚 Conditions in Wayanad look stable. Stay positive — I'm here if you need weather updates!"
      : s.noRisk;
  }

  // --- Weather responses ---

  // Rain tomorrow
  if ((q.includes("rain") || q.includes("precipitation") || /മഴ|மழை|बारिश|వర్షం|ಮಳೆ|বৃষ্টি|ବର୍ଷା|ਮੀਂਹ/.test(input)) && (q.includes("tomorrow") || /നാളെ|நாளை|कल|రేపు|ನಾಳೆ|আগামীকাল|ଆସନ୍ତାକାଲି|ਕੱਲ੍ਹ/.test(input))) {
    const cls = classifyRainfall(tomorrow.totalPrecip / 24);
    return `${s.rainfallOutlook}\n\n**${tomorrow.dayLabel}**: ${cls} (${tomorrow.totalPrecip} mm)`;
  }

  // Rain general
  if (q.includes("rain") || q.includes("precipitation") || q.includes("rainfall") || /മഴ|மழை|बारिश|వర్షం|ಮಳೆ|বৃষ্টি|ବର୍ଷା|ਮੀਂਹ|पाऊस/.test(input)) {
    const outlook = next5.map(d => `- **${d.dayLabel} (${d.date})**: ${classifyRainfall(d.totalPrecip / 24)} (${d.totalPrecip} mm)`).join("\n");
    return `${s.rainfallOutlook}\n\n${outlook}`;
  }

  // Temperature trend
  if ((q.includes("temperature") || q.includes("temp") || /താപനില|வெப்பநிலை|तापमान|ఉష్ణోగ్రత|ತಾಪಮಾನ|তাপমাত্রা|ତାପମାତ୍ରା|ਤਾਪਮਾਨ/.test(input)) && (q.includes("trend") || q.includes("next") || q.includes("week") || /പ്രവണത|போக்கு|रुझान|ధోరణి|ಪ್ರವೃತ್ತಿ|প্রবণতা|ଧାରା|ਰੁਝਾਨ/.test(input))) {
    const trend = next5.map(d => `- **${d.dayLabel}**: ${d.minTemp}°C – ${d.maxTemp}°C (avg ${d.avgTemp}°C)`).join("\n");
    return `${s.tempTrend}\n\n${trend}`;
  }

  // Current temperature
  if (q.includes("temperature") || q.includes("temp") || q.includes("hot") || q.includes("cold") || /താപനില|வெப்பநிலை|तापमान|गरम|ठंड|ఉష్ణోగ్రత|ತಾಪಮಾನ|তাপমাত্রা|ତାପମାତ୍ରା|ਤਾਪਮਾਨ/.test(input)) {
    return `${s.locationLabel}: **${current.temperature_2m}°C** 🌡️ | 💧 ${current.relative_humidity_2m}% | 💨 ${current.wind_speed_10m} km/h`;
  }

  // Flood risk
  if (q.includes("flood") || q.includes("risk") || q.includes("danger") || /വെള്ളപ്പൊക്കം|வெள்ளம்|बाढ़|వరద|ಪ್ರವಾಹ|বন্যা|ବନ୍ୟା|ਹੜ੍ਹ|पूर/.test(input)) {
    const heavyDays = next5.filter(d => d.totalPrecip > 50);
    if (heavyDays.length > 0) {
      return `${s.floodRisk} ${heavyDays.map(d => `${d.dayLabel}: ${d.totalPrecip}mm`).join(", ")}`;
    }
    return s.noRisk;
  }

  // Humidity
  if (q.includes("humid") || /ഈർപ്പം|ஈரப்பதம்|नमी|తేమ|ತೇವಾಂಶ|আর্দ্রতা|ଆର୍ଦ୍ରତା|ਨਮੀ|आर्द्रता/.test(input)) {
    return `${s.locationLabel} 💧 **${current.relative_humidity_2m}%**`;
  }

  // Wind
  if (q.includes("wind") || /കാറ്റ്|காற்று|हवा|గాలి|ಗಾಳಿ|বাতাস|ପବନ|ਹਵਾ|वारा/.test(input)) {
    return `${s.locationLabel} 💨 **${current.wind_speed_10m} km/h**`;
  }

  // Weather general
  if (q.includes("weather") || q.includes("today") || q.includes("current") || q.includes("now") || /കാലാവസ്ഥ|வானிலை|मौसम|ഇന്ന്|இன்று|आज|వాతావరణం|ಹವಾಮಾನ|আবহাওয়া|ପାଣିପାଗ|ਮੌਸਮ|हवामान/.test(input)) {
    return `${s.currentWeather}\n\n- 🌡️ **${current.temperature_2m}°C**\n- 💧 ${current.precipitation} mm\n- 💨 ${current.wind_speed_10m} km/h\n- 🌫️ ${current.relative_humidity_2m}%`;
  }

  // Hello
  if (q.match(/\b(hello|hi|hey|hola|namaste)\b/) || /ഹലോ|നമസ്കാരം|வணக்கம்|नमस्ते|నమస్కారం|ನಮಸ್ಕಾರ|নমস্কার|নমস্কাৰ|ନମସ୍କାର|ਸਤ ਸ੍ਰੀ ਅਕਾਲ|नमस्कार/.test(input)) {
    return s.greeting;
  }

  // Help
  if (q.includes("help") || q.includes("what can") || /സഹായം|உதவி|मदद|సహాయం|ಸಹಾಯ|সাহায্য|ସାହାଯ୍ୟ|ਮਦਦ/.test(input)) {
    return `${s.helpIntro}\n\n${s.helpItems.map(i => `- ${i}`).join("\n")}`;
  }

  return s.askRephrase;
}

export function getAvailableLanguages() {
  return [
    { code: "en" as Lang, label: "English", flag: "🇬🇧" },
    { code: "ml" as Lang, label: "മലയാളം", flag: "🇮🇳" },
    { code: "hi" as Lang, label: "हिन्दी", flag: "🇮🇳" },
    { code: "ta" as Lang, label: "தமிழ்", flag: "🇮🇳" },
    { code: "te" as Lang, label: "తెలుగు", flag: "🇮🇳" },
    { code: "kn" as Lang, label: "ಕನ್ನಡ", flag: "🇮🇳" },
    { code: "mr" as Lang, label: "मराठी", flag: "🇮🇳" },
    { code: "or" as Lang, label: "ଓଡ଼ିଆ", flag: "🇮🇳" },
    { code: "bn" as Lang, label: "বাংলা", flag: "🇮🇳" },
    { code: "as" as Lang, label: "অসমীয়া", flag: "🇮🇳" },
    { code: "pa" as Lang, label: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
  ];
}
