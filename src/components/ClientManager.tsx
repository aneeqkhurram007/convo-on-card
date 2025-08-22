import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ClientCard from "./ClientCard";
import AddClientModal from "./AddClientModal";
import ChatPopup from "./ChatPopup";
import { Client } from "@/types/client";
import { useSupabaseClients } from "@/hooks/useSupabaseClients";

const ClientManager = () => {
  const { clients, messages, loading, addClient, sendMessage } =
    useSupabaseClients();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleAddClient = async (
    clientData: Omit<Client, "id" | "created_at" | "updated_at">
  ) => {
    try {
      await addClient(clientData);
    } catch (error) {
      console.error("Error adding client:", error);
    }
  };

  const handleClientClick = (client: Client) => {
    setSelectedClient(client);
    setIsChatOpen(true);
  };

  const handleSendMessage = async (clientId: number, content: string) => {
    try {
      await sendMessage(clientId, content);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Client Manager
            </h1>
            <p className="text-muted-foreground">
              Track your client interactions and follow-ups
            </p>
          </div>

          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary-hover flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </Button>
        </div>

        {/* Clients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clients.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground text-lg mb-4">
                No clients added yet
              </p>
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Client
              </Button>
            </div>
          ) : (
            clients.map((client) => (
              <ClientCard
                clientMessages={messages.filter(
                  (message) => message.client_id === client.id
                )}
                key={client.id}
                client={client}
                onClick={handleClientClick}
              />
            ))
          )}
        </div>

        {/* Modals */}
        <AddClientModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddClient={handleAddClient}
        />

        <ChatPopup
          client={selectedClient}
          isOpen={isChatOpen}
          onClose={() => {
            setIsChatOpen(false);
            setSelectedClient(null);
          }}
          messages={messages}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
};

export default ClientManager;
