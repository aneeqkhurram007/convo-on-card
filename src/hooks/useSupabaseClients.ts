import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Client, Message } from "@/types/client";
import { useToast } from "@/hooks/use-toast";

export const useSupabaseClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch clients
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const { data, error } = await supabase
          .from("linkedin_clients")
          .select()
          .order("created_at", { ascending: false });

        if (error) throw error;
        setClients(data || []);
      } catch (error) {
        console.error("Error fetching clients:", error);
        toast({
          title: "Error",
          description: "Failed to fetch clients",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, [toast]);

  // Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from("linkedin_messages")
          .select("*")
          .order("timestamp", { ascending: true });

        if (error) throw error;
        setMessages(data || []);
      } catch (error) {
        console.error("Error fetching messages:", error);
        toast({
          title: "Error",
          description: "Failed to fetch messages",
          variant: "destructive",
        });
      }
    };

    const clearTimer = setInterval(() => {
      fetchMessages();
    }, 5000);

    return () => {
      clearTimeout(clearTimer);
    };
  }, [toast]);

  // Set up real-time subscriptions
  useEffect(() => {
    // Subscribe to clients changes
    const clientsChannel = supabase
      .channel("linkedin-clients-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "linkedin_clients",
        },
        (payload) => {
          console.log("Client change received:", payload);

          if (payload.eventType === "INSERT") {
            setClients((prev) => [payload.new as Client, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setClients((prev) =>
              prev.map((client) =>
                client.id === payload.new.id ? (payload.new as Client) : client
              )
            );
          } else if (payload.eventType === "DELETE") {
            setClients((prev) =>
              prev.filter((client) => client.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    // Subscribe to messages changes
    const messagesChannel = supabase
      .channel("messages-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          console.log("Message change received:", payload);

          if (payload.eventType === "INSERT") {
            setMessages((prev) => [...prev, payload.new as Message]);
          } else if (payload.eventType === "UPDATE") {
            setMessages((prev) =>
              prev.map((message) =>
                message.id === payload.new.id
                  ? (payload.new as Message)
                  : message
              )
            );
          } else if (payload.eventType === "DELETE") {
            setMessages((prev) =>
              prev.filter((message) => message.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(clientsChannel);
      supabase.removeChannel(messagesChannel);
    };
  }, []);

  // Add client
  const addClient = async (
    clientData: Omit<Client, "id" | "created_at" | "updated_at">
  ) => {
    try {
      const { data, error } = await supabase
        .from("linkedin_clients")
        .insert([clientData])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Client added successfully",
      });

      return data;
    } catch (error) {
      console.error("Error adding client:", error);
      toast({
        title: "Error",
        description: "Failed to add client",
        variant: "destructive",
      });
      throw error;
    }
  };

  // Send message
  const sendMessage = async (clientId: number, content: string) => {
    try {
      const { data, error } = await supabase
        .from("linkedin_messages")
        .insert([
          {
            client_id: clientId,
            content,
            is_sent: false,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Update client's last interaction
      await supabase
        .from("linkedin_clients")
        .update({ last_interaction: new Date().toISOString() })
        .eq("id", clientId);

      return data;
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
      throw error;
    }
  };

  return {
    clients,
    messages,
    loading,
    addClient,
    sendMessage,
  };
};
