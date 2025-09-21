import { useRef, useState } from "react";
import { useChat } from "../hooks/useChat";

export const UI = ({ hidden, showControls = true, showChat = true, ...props }) => {
  const input = useRef();
  const { chat, loading, cameraZoomed, setCameraZoomed, message, chatHistory } = useChat();
  const [isListening, setIsListening] = useState(false);
  const recognition = useRef(null);

  // Initialize Web Speech API
  if (typeof window !== "undefined") {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition && !recognition.current) {
      recognition.current = new SpeechRecognition();
      recognition.current.lang = "en-US";
      recognition.current.interimResults = false;
      recognition.current.continuous = false;

      recognition.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        input.current.value = transcript;
        setIsListening(false);
        if (transcript && !loading && !message) {
          chat(transcript);
          input.current.value = "";
        }
      };

      recognition.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        input.current.placeholder = "Sweetheart, I couldn’t hear you. Try speaking again?";
      };

      recognition.current.onend = () => {
        setIsListening(false);
        input.current.placeholder = "Type your message...";
      };
    }
  }

  const sendMessage = () => {
    const text = input.current.value;
    if (!loading && !message && text.trim()) {
      chat(text);
      input.current.value = "";
    }
  };

  const toggleMic = () => {
    if (!recognition.current) {
      input.current.placeholder = "Speech recognition not supported in this browser.";
      return;
    }
    if (isListening) {
      recognition.current.stop();
    } else {
      recognition.current.start();
      setIsListening(true);
      input.current.placeholder = "Listening to your heart...";
      input.current.value = "";
    }
  };

  if (hidden) {
    return null;
  }

  return (
    <div className="relative h-full">
      {showControls && (
        <button
          onClick={() => setCameraZoomed(!cameraZoomed)}
          className="bg-gray-900/80 hover:bg-gray-800 text-white p-3 rounded-xl transition-all duration-300"
        >
          {cameraZoomed ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5h-6" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
            </svg>
          )}
        </button>
      )}

      {showChat && (
        <div className="h-full flex flex-col">
          <div className="flex-1 bg-gray-900/95 backdrop-blur-lg p-6 mb-4 overflow-y-auto">
            <div className="flex flex-col space-y-4">
              {chatHistory.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                      msg.type === 'user'
                        ? 'bg-pink-600/80 text-white rounded-tr-sm'
                        : 'bg-gray-800/80 text-gray-100 rounded-tl-sm'
                    }`}
                  >
                    <p className="text-sm md:text-base">{msg.text}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-800/80 text-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="flex gap-3 items-center bg-gray-900/80 p-4 rounded-2xl backdrop-blur-lg">
            <input
              className="flex-grow bg-gray-800/50 text-white placeholder:text-gray-400 p-4 rounded-xl border border-gray-700/50 focus:border-pink-500/50 focus:ring-2 focus:ring-pink-500/20 focus:outline-none transition-all duration-300"
              placeholder="Type your message..."
              ref={input}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isListening) {
                  sendMessage();
                }
              }}
            />
            <button
              onClick={toggleMic}
              className={`flex items-center justify-center bg-gray-800 hover:bg-gray-700 text-white p-4 rounded-xl transition-all duration-300 ${
                isListening ? "ring-2 ring-pink-500/50 bg-gray-700" : ""
              }`}
              disabled={loading || message}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
            </button>
            <button
              disabled={loading || message || isListening}
              onClick={sendMessage}
              className={`bg-pink-600 hover:bg-pink-500 text-white px-6 p-4 rounded-xl font-medium transition-all duration-300 ${
                loading || message || isListening ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};