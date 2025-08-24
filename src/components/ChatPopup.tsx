import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useState, useEffect, useRef } from "react";
import { Client, Message } from "@/types/client";
import ReplyWindow from "./ReplyWindow";

interface ChatPopupProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  onSendMessage: (clientId: number, content: string) => void;
}

const ChatPopup = ({
  client,
  isOpen,
  onClose,
  messages,
  onSendMessage,
}: ChatPopupProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isReplyWindowOpen, setIsReplyWindowOpen] = useState(false);
  const [currentMessage, setCurrentMessage] = useState<Message | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (!client) return null;

  const clientMessages = messages.filter((msg) => msg.client_id === client.id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md h-[600px] flex flex-col p-0 bg-background border-border">
        {/* Chat Header */}
        <DialogHeader className="flex flex-row items-center justify-between p-4 border-b border-border">
          <div>
            <DialogTitle className="text-foreground text-lg">
              {client.name}
            </DialogTitle>
          </div>
        </DialogHeader>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {clientMessages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            clientMessages.map((message) => (
              <>
                <div
                  key={message.id}
                  className={`flex justify-center`}
                  onClick={() => {
                    setCurrentMessage(message);
                    setIsReplyWindowOpen(true);
                  }}
                >
                  <div className="flex flex-col max-w-[80%]">
                    <div
                      className={`${
                        message.is_sent
                          ? "chat-message-sent"
                          : "chat-message-received"
                      } cursor-pointer`}
                    >
                      <p className="text-sm">
                        {typeof message.content === "string" &&
                        !message.content.startsWith("{") ? (
                          <>{message.content}</>
                        ) : (
                          Object.keys(JSON.parse(message.content)).map(
                            (key) => (
                              <div
                                key={key}
                                className="flex flex-col space-y-1 text-sm border-b border-border pb-2"
                              >
                                <p className="font-semibold uppercase">{key}</p>
                                <p>{JSON.parse(message.content)[key]}</p>
                              </div>
                            )
                          )
                        )}
                      </p>{" "}
                    </div>
                    <span
                      className={`text-xs text-muted-foreground mt-1 ${
                        message.is_sent ? "text-right" : "text-left"
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                </div>
                <ReplyWindow
                  client={client}
                  isOpen={isReplyWindowOpen}
                  onClose={() => {
                    setIsReplyWindowOpen(false);
                    setCurrentMessage(null);
                  }}
                  currentMessage={currentMessage}
                />
              </>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChatPopup;
