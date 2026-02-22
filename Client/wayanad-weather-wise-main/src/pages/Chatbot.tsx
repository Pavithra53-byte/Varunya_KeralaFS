import { useState, useRef, useEffect } from "react";
import { Send, Globe, Mic, MicOff, Volume2, VolumeX, Bot, User } from "lucide-react";
import varunyaLogo from "@/assets/varunya-logo.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWeatherData } from "@/hooks/useWeatherData";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { generateResponse, getAvailableLanguages, type Lang } from "@/lib/chatbot";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "bot";
  content: string;
}

const quickQuestions: Record<Lang, string[]> = {
  en: ["Will it rain tomorrow?", "Temperature trend", "Flood risk?", "Current weather"],
  ml: ["നാളെ മഴ പെയ്യുമോ?", "താപനില പ്രവണത", "വെള്ളപ്പൊക്ക സാധ്യത?", "ഇന്നത്തെ കാലാവസ്ഥ"],
  hi: ["कल बारिश होगी?", "तापमान रुझान", "बाढ़ का खतरा?", "आज का मौसम"],
  ta: ["நாளை மழை வருமா?", "வெப்பநிலை போக்கு", "வெள்ள ஆபத்து?", "இன்றைய வானிலை"],
  te: ["రేపు వర్షం వస్తుందా?", "ఉష్ణోగ్రత ధోరణి", "వరద ప్రమాదం?", "ప్రస్తుత వాతావరణం"],
  kn: ["ನಾಳೆ ಮಳೆ ಬರುತ್ತಾ?", "ತಾಪಮಾನ ಪ್ರವೃತ್ತಿ", "ಪ್ರವಾಹ ಅಪಾಯ?", "ಪ್ರಸ್ತುತ ಹವಾಮಾನ"],
  mr: ["उद्या पाऊस पडेल?", "तापमान कल", "पूर धोका?", "सध्याचे हवामान"],
  or: ["ଆସନ୍ତାକାଲି ବର୍ଷା ହେବ?", "ତାପମାତ୍ରା ଧାରା", "ବନ୍ୟା ବିପଦ?", "ବର୍ତ୍ତମାନ ପାଣିପାଗ"],
  bn: ["আগামীকাল বৃষ্টি হবে?", "তাপমাত্রা প্রবণতা", "বন্যা ঝুঁকি?", "বর্তমান আবহাওয়া"],
  as: ["কাইলৈ বৰষুণ হ'ব?", "তাপমাত্ৰা ধাৰা", "বানপানীৰ বিপদ?", "বৰ্তমান বতৰ"],
  pa: ["ਕੱਲ੍ਹ ਮੀਂਹ ਪਵੇਗਾ?", "ਤਾਪਮਾਨ ਰੁਝਾਨ", "ਹੜ੍ਹ ਖ਼ਤਰਾ?", "ਮੌਜੂਦਾ ਮੌਸਮ"],
};

export default function Chatbot() {
  const { data, isLoading } = useWeatherData();
  const [lang, setLang] = useState<Lang>("en");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [showLangPicker, setShowLangPicker] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const languages = getAvailableLanguages();
  const { isListening, isSpeaking, startListening, stopListening, speak, stopSpeaking } = useVoiceAssistant(lang);

  useEffect(() => {
    if (data) {
      const greeting = generateResponse("hello", data, lang);
      setMessages([{ role: "bot", content: greeting }]);
    }
  }, [data, lang]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (text?: string) => {
    const userMsg = (text || input).trim();
    if (!userMsg || !data) return;
    setInput("");

    const botResponse = generateResponse(userMsg, data, lang);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMsg },
      { role: "bot", content: botResponse },
    ]);

    // Auto-speak bot response
    speak(botResponse);
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((text) => {
        setInput(text);
        handleSend(text);
      });
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading climate data for VARUNYA..." />;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] p-1" style={{ overflow: 'visible' }}>
      {/* Header */}
      <div className="flex items-start justify-between animate-fade-in mb-4 relative" style={{ zIndex: 1000 }}>
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <img src={varunyaLogo} alt="VARUNYA" className="w-10 h-10 rounded-full object-cover" />
            <div>
              <h1 className="text-2xl font-bold font-display text-foreground">VARUNYA</h1>
              <p className="text-xs text-muted-foreground">Wayanad Climate Voice Assistant • {languages.find(l => l.code === lang)?.label}</p>
            </div>
          </div>
        </div>

        {/* Language picker */}
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLangPicker(!showLangPicker)}
            className="gap-2 relative"
          >
            <Globe className="h-4 w-4" />
            {languages.find(l => l.code === lang)?.flag} {languages.find(l => l.code === lang)?.label}
          </Button>
          {showLangPicker && (
            <>
              <div className="fixed inset-0" style={{ zIndex: 9998 }} onClick={() => setShowLangPicker(false)} />
              <div
                className="bg-popover border border-border rounded-lg shadow-2xl min-w-[200px] max-h-[360px] overflow-y-auto"
                style={{ position: 'absolute', zIndex: 9999, top: '44px', right: 0 }}
              >
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code); setShowLangPicker(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-accent transition-colors flex items-center gap-2 ${lang === l.code ? "bg-accent font-medium text-accent-foreground" : "text-popover-foreground"}`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 glass-card rounded-xl overflow-hidden flex flex-col" style={{ zIndex: 1 }}>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
            >
              {msg.role === "bot" && (
              <img src={varunyaLogo} alt="VARUNYA" className="w-7 h-7 rounded-full object-cover flex-shrink-0 mb-1" />
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "gradient-primary text-primary-foreground rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                }`}
              >
                {msg.role === "bot" ? (
                  <div className="prose prose-sm max-w-none [&_p]:m-0 [&_ul]:mt-1 [&_li]:mt-0.5">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mb-1">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Voice status indicator */}
        {(isListening || isSpeaking) && (
          <div className="px-4 py-2 bg-primary/5 border-t border-border flex items-center gap-2 text-xs text-primary">
            {isListening && (
              <>
                <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                Listening...
              </>
            )}
            {isSpeaking && (
              <>
                <Volume2 className="h-3 w-3 animate-pulse" />
                Speaking...
                <button onClick={stopSpeaking} className="ml-auto text-muted-foreground hover:text-foreground">
                  <VolumeX className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-border">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Button
              type="button"
              size="icon"
              variant={isListening ? "destructive" : "outline"}
              onClick={handleVoiceInput}
              className="flex-shrink-0"
              title={isListening ? "Stop listening" : "Voice input"}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === "en" ? "Ask VARUNYA about Wayanad's weather..." : `${languages.find(l => l.code === lang)?.label}...`}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <div className="flex gap-2 mt-2 flex-wrap">
            {(quickQuestions[lang] || quickQuestions.en).map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
