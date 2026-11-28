"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateWorkflowDialog } from "./create-workflow-dialog";

export default function CreateWorkflowButton() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Button className="bg-primary" onClick={() => setDialogOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Add Workflow
      </Button>

      <CreateWorkflowDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
