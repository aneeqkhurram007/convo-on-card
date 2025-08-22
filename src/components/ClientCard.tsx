import { Client, Message } from "@/types/client";
import { Dot, Linkedin } from "lucide-react";

interface ClientCardProps {
  client: Client;
  onClick: (client: Client) => void;
  clientMessages: Message[];
}

const ClientCard = ({ client, onClick, clientMessages }: ClientCardProps) => {
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMonths = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24 * 30)
    );

    if (diffInMonths === 0) {
      const diffInDays = Math.floor(
        (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
      );
      return diffInDays === 0
        ? "today"
        : `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
    }

    return `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="client-card group relative" onClick={() => onClick(client)}>
      {client &&
        new Date(client?.last_interaction) <
          new Date(clientMessages[clientMessages.length - 1]?.created_at) && (
          <div className="absolute -top-10 -right-10">
            <Dot className="w-24 h-24 text-red-500" />
          </div>
        )}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-card-foreground group-hover:text-primary transition-colors">
          {client.name}
        </h3>
        {client.linkedin_url && (
          <div className="p-2 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Linkedin className="w-4 h-4 text-primary" />
          </div>
        )}
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        <p>Added {formatTimeAgo(client.created_at)}</p>
        <p>
          Last interaction:{" "}
          {client.last_interaction
            ? formatDate(client.last_interaction)
            : "Never"}
        </p>
        {client.reachout_date && (
          <p>Reachout: {formatDate(client.reachout_date)}</p>
        )}
      </div>
    </div>
  );
};

export default ClientCard;
