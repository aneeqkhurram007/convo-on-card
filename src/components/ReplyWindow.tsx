import { Client, Message, Reply } from "@/types/client";
import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ReplyWindow: React.FC<{
  isOpen: boolean;
  onClose: React.Dispatch<React.SetStateAction<boolean>>;
  currentMessage: Message;
  client: Client;
}> = ({ isOpen, onClose, currentMessage, client }) => {
  const [messageInput, setMessageInput] = useState("");
  const [replies, setreplies] = useState<Reply[]>([]);

  useEffect(() => {
    if (!currentMessage) return;
    const fetchReplies = async () => {
      const { data, error } = await supabase
        .from("linkedin_replies")
        .select("*")
        .eq("primary_message", currentMessage.id);

      if (error) {
        console.error("Error fetching replies:", error);
      } else {
        setreplies(data || []);
      }
    };
    fetchReplies();
    const interval = setInterval(() => {
      fetchReplies();
    }, 5000);
    return () => clearInterval(interval);
  }, [currentMessage]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !client) return;

    const { data, error } = await supabase
      .from("linkedin_replies")
      .insert({
        content: messageInput.trim(),
        primary_message: currentMessage.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error sending message:", error);
    } else {
      setreplies([...replies, data]);
    }

    setMessageInput("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="flex flex-col max-h-[500px] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between p-4 border-b border-border">
          <DialogTitle className="text-foreground text-lg">
            {client.name} Replies
          </DialogTitle>
        </DialogHeader>
        {replies.map((reply) => (
          <div className="flex flex-col rounded-md p-2 bg-black" key={reply.id}>
            <p className="text-sm">{reply?.content}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(reply?.created_at).toLocaleString()}
            </p>
          </div>
        ))}

        {/* Message Input */}
        <form
          onSubmit={handleSendMessage}
          className="p-4 border-t border-border"
        >
          <div className="flex space-x-2">
            <Input
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 chat-input"
            />
            <Button
              type="submit"
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
              disabled={!messageInput.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReplyWindow;
