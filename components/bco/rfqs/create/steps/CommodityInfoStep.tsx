"use client";

import { useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type Commodity = {
  id: string;
  type: string;
  weight: string;
  value: string;
  description: string;
};

interface CommodityInfoStepProps {
  data: Commodity[];
  onDataChange: (data: Commodity[]) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export default function CommodityInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: CommodityInfoStepProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCommodity, setEditingCommodity] = useState<Commodity | null>(
    null
  );
  const [currentCommodity, setCurrentCommodity] = useState<Commodity>({
    id: "",
    type: "",
    weight: "",
    value: "",
    description: "",
  });

  useEffect(() => {
    // Validate that at least one commodity exists and is properly filled
    const isValid =
      data.length > 0 &&
      data.some(
        commodity =>
          commodity.description.trim() !== "" &&
          commodity.type !== "" &&
          commodity.weight.trim() !== "" &&
          commodity.value.trim() !== ""
      );

    onValidationChange?.(isValid);
  }, [data, onValidationChange]);

  const openAddDialog = () => {
    setCurrentCommodity({
      id: Date.now().toString(),
      type: "",
      weight: "",
      value: "",
      description: "",
    });
    setEditingCommodity(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (commodity: Commodity) => {
    setCurrentCommodity({ ...commodity });
    setEditingCommodity(commodity);
    setIsDialogOpen(true);
  };

  const saveCommodity = () => {
    if (editingCommodity) {
      // Update existing commodity
      const updatedData = data.map(c =>
        c.id === editingCommodity.id ? currentCommodity : c
      );
      onDataChange(updatedData);
    } else {
      // Add new commodity
      onDataChange([...data, currentCommodity]);
    }
    setIsDialogOpen(false);
  };

  const deleteCommodity = (id: string) => {
    const updatedData = data.filter(c => c.id !== id);
    onDataChange(updatedData);
  };

  const updateCurrentField = (field: keyof Commodity, value: string) => {
    setCurrentCommodity(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const isCurrentCommodityValid = () => {
    return (
      currentCommodity.description.trim() !== "" &&
      currentCommodity.type !== "" &&
      currentCommodity.weight.trim() !== "" &&
      currentCommodity.value.trim() !== ""
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold">Commodity Info</h3>
        <p className="text-muted-foreground">
          Share details of the commodity(ies) to be shipped
        </p>
      </div>

      <div className="space-y-4">
        {data.length > 0 ? (
          data.map(commodity => (
            <div key={commodity.id} className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">
                  {commodity.description || "Unnamed Commodity"}
                </h4>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(commodity)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteCommodity(commodity.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Package Type:</span>
                  <p>{commodity.type || "Not specified"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Package Weight (net):
                  </span>
                  <p>{commodity.weight || "Not specified"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Cargo Value:</span>
                  <p>{commodity.value || "Not specified"}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center text-muted-foreground">
            No commodities added yet
          </div>
        )}

        <Button
          variant="outline"
          onClick={openAddDialog}
          className="flex w-full items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add New Commodity
        </Button>
      </div>

      <div className="pt-4">
        <Button variant="link" className="p-0 text-sm text-muted-foreground">
          I&apos;ll do this later
        </Button>
      </div>

      {/* Commodity Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCommodity ? "Edit Commodity" : "Add New Commodity"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Please enter"
                value={currentCommodity.description}
                onChange={e =>
                  updateCurrentField("description", e.target.value)
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Package Type</Label>
              <Select
                value={currentCommodity.type}
                onValueChange={value => updateCurrentField("type", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Please select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bag">Bag</SelectItem>
                  <SelectItem value="box">Box</SelectItem>
                  <SelectItem value="pallet">Pallet</SelectItem>
                  <SelectItem value="container">Container</SelectItem>
                  <SelectItem value="crate">Crate</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="net-weight">Package Weight (Net)</Label>
                <div className="flex">
                  <Input
                    id="net-weight"
                    placeholder="Please enter"
                    value={currentCommodity.weight}
                    onChange={e => updateCurrentField("weight", e.target.value)}
                    className="rounded-r-none"
                  />
                  <Select defaultValue="kg">
                    <SelectTrigger className="w-20 rounded-l-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">KG</SelectItem>
                      <SelectItem value="lbs">LBS</SelectItem>
                      <SelectItem value="tons">Tons</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gross-weight">Package Weight (Gross)</Label>
                <div className="flex">
                  <Input
                    id="gross-weight"
                    placeholder="Please enter"
                    className="rounded-r-none"
                  />
                  <Select defaultValue="kg">
                    <SelectTrigger className="w-20 rounded-l-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">KG</SelectItem>
                      <SelectItem value="lbs">LBS</SelectItem>
                      <SelectItem value="tons">Tons</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cargo-value">Cargo Value</Label>
              <div className="flex">
                <Input
                  id="cargo-value"
                  placeholder="Enter amount"
                  value={currentCommodity.value}
                  onChange={e => updateCurrentField("value", e.target.value)}
                  className="rounded-r-none"
                />
                <Select defaultValue="usd">
                  <SelectTrigger className="w-20 rounded-l-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usd">USD</SelectItem>
                    <SelectItem value="eur">EUR</SelectItem>
                    <SelectItem value="gbp">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={saveCommodity}
              className="w-full"
              disabled={!isCurrentCommodityValid()}
            >
              Save and Continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
