import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Client } from "@/types/client";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddClient: (
    client: Omit<Client, "id" | "created_at" | "updated_at">
  ) => void;
}

const AddClientModal = ({
  isOpen,
  onClose,
  onAddClient,
}: AddClientModalProps) => {
  const [formData, setFormData] = useState({
    name: "",
    linkedinUrl: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newClient = {
      name: formData.name.trim(),
      linkedin_url: formData.linkedinUrl.trim() || "",
      last_interaction: new Date().toISOString(),
    };

    onAddClient(newClient);
    setFormData({ name: "", linkedinUrl: "" });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-card-foreground">
            Add New Client
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-card-foreground">
              Name *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Enter client name"
              className="bg-input border-border text-foreground"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedin" className="text-card-foreground">
              LinkedIn URL *
            </Label>
            <Input
              id="linkedin"
              value={formData.linkedinUrl}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  linkedinUrl: e.target.value,
                }))
              }
              placeholder="https://linkedin.com/in/username"
              className="bg-input border-border text-foreground"
              required
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-border text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              Add Client
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddClientModal;
