"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { ChatMessage, ChatResponse, DataRequest, DataResponse } from "@/types/chat";

interface ChatWidgetProps {
  className?: string;
}

export default function ChatWidget({ className = "" }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Bonjour ! Je suis votre assistant Atlas. Comment puis-je vous aider aujourd'hui ?",
      timestamp: new Date(0),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<DataRequest | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const addMessage = useCallback((role: ChatMessage["role"], content: string) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role,
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, message]);
    return message;
  }, []);

  const callDataAPI = useCallback(async (dataRequest: DataRequest): Promise<DataResponse> => {
    const response = await fetch("/api/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dataRequest),
    });
    return response.json();
  }, []);

  const handleConfirmAction = useCallback(async () => {
    if (!pendingAction) return;

    setIsLoading(true);
    const confirmRequest: DataRequest = { ...pendingAction, confirm: true };
    const result = await callDataAPI(confirmRequest);

    if (result.success) {
      addMessage("assistant", result.message);
    } else {
      addMessage("assistant", `Erreur : ${result.message}`);
    }

    setPendingAction(null);
    setIsLoading(false);
  }, [pendingAction, callDataAPI, addMessage]);

  const handleCancelAction = useCallback(() => {
    addMessage("assistant", "Action annulée.");
    setPendingAction(null);
  }, [addMessage]);

  const parseAssistantResponse = useCallback(
    async (content: string): Promise<void> => {
      const lowerContent = content.toLowerCase();

      if (lowerContent.includes("créer") || lowerContent.includes("ajouter") || lowerContent.includes("nouveau projet")) {
        const nameMatch = content.match(/[""](.+?)[""]/) || content.match(/projet\s+[""]?(.+?)[""]?\s/i);
        const projectName = nameMatch ? nameMatch[1] : "Nouveau projet";

        const dataRequest: DataRequest = {
          action: "create",
          resource: "projects",
          data: { name: projectName },
        };
        const result = await callDataAPI(dataRequest);

        if (result.requiresConfirmation) {
          setPendingAction(dataRequest);
          addMessage("assistant", result.message);
        } else if (result.success) {
          addMessage("assistant", result.message);
        } else {
          addMessage("assistant", `Erreur : ${result.message}`);
        }
      } else if (lowerContent.includes("rechercher") || lowerContent.includes("trouver") || lowerContent.includes("liste")) {
        const dataRequest: DataRequest = {
          action: "search",
          resource: "projects",
          query: content,
        };
        const result = await callDataAPI(dataRequest);

        if (result.success && result.data) {
          const projects = result.data as Array<{ name: string; status: string }>;
          if (projects.length === 0) {
            addMessage("assistant", "Aucun projet trouvé.");
          } else {
            const list = projects.map((p) => `• ${p.name} (${p.status})`).join("\n");
            addMessage("assistant", `Voici vos projets :\n${list}`);
          }
        } else {
          addMessage("assistant", `Erreur : ${result.message}`);
        }
      } else {
        addMessage("assistant", content);
      }
    },
    [callDataAPI, addMessage]
  );

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = addMessage("user", input.trim());
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp,
          })),
        }),
      });

      const data: ChatResponse = await response.json();

      if (data.error) {
        addMessage("assistant", `❌ ${data.error}`);
      } else if (data.message) {
        await parseAssistantResponse(data.message.content);
      }
    } catch (error) {
      addMessage("assistant", "❌ Erreur de connexion. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, addMessage, parseAssistantResponse]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl ${
          isOpen ? "rotate-45" : ""
        } ${className}`}
        aria-label={isOpen ? "Fermer le chat" : "Ouvrir le chat"}
      >
        {isOpen ? (
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
        )}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 flex h-[500px] w-80 flex-col rounded-2xl bg-white shadow-2xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
          <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Assistant Atlas</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Toujours là pour vous aider</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                    message.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-white"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.role === "user" ? "text-blue-200" : "text-gray-400"
                    }`}
                  >
                    {message.id === "welcome"
                      ? "Maintenant"
                      : message.timestamp.toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-2">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" />
                    <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0.2s]" />
                    <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {pendingAction && (
            <div className="border-t border-gray-200 p-3 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-2">
                ⚠️ Confirmation requise
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmAction}
                  className="flex-1 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                >
                  Confirmer
                </button>
                <button
                  onClick={handleCancelAction}
                  className="flex-1 rounded-lg bg-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-200"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-gray-200 p-4 dark:border-gray-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Écrivez votre message..."
                disabled={isLoading}
                className="flex-1 rounded-xl border border-gray-300 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
