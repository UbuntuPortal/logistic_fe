import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";
import { type FormData, type Commodity } from "../useMultiStepForm";

type CommoditySectionProps = {
  data: FormData;
  updateData: (data: Partial<FormData>) => void;
};

// This type should be defined where it can be shared, e.g., in useMultiStepForm.ts
export type Commodity = {
  id: string;
  type: string;
  weight: string;
  value: string;
  description: string;
};

export function CommoditySection({ data, updateData }: CommoditySectionProps) {
  const { commodities } = data;

  const handleCommodityChange = (
    id: string,
    field: keyof Omit<Commodity, "id">,
    value: string
  ) => {
    const newCommodities = commodities.map((commodity) =>
      commodity.id === id ? { ...commodity, [field]: value } : commodity
    );
    updateData({ commodities: newCommodities });
  };

  const handleAddCommodity = () => {
    const newCommodity: Commodity = {
      // Use a more robust unique ID generator in a real app
      id: `commodity-${Date.now()}`,
      type: "",
      weight: "",
      value: "",
      description: "",
    };
    updateData({ commodities: [...commodities, newCommodity] });
  };

  const handleRemoveCommodity = (id: string) => {
    // Prevent removing the last item to ensure there's always at least one
    if (commodities.length <= 1) return;
    const newCommodities = commodities.filter(
      (commodity) => commodity.id !== id
    );
    updateData({ commodities: newCommodities });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Commodity Information</h3>
        <Button variant="outline" size="sm" onClick={handleAddCommodity}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>

      <div className="space-y-6">
        {commodities.map((commodity, index) => (
          <div
            key={commodity.id}
            className="grid gap-4 border p-4 rounded-md relative"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor={`type-${commodity.id}`}>Commodity Type</Label>
                <Input
                  id={`type-${commodity.id}`}
                  placeholder="e.g., Electronics"
                  value={commodity.type}
                  onChange={(e) =>
                    handleCommodityChange(commodity.id, "type", e.target.value)
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`weight-${commodity.id}`}>Weight (kg)</Label>
                <Input
                  id={`weight-${commodity.id}`}
                  placeholder="e.g., 1200"
                  type="number"
                  value={commodity.weight}
                  onChange={(e) =>
                    handleCommodityChange(
                      commodity.id,
                      "weight",
                      e.target.value
                    )
                  }
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`description-${commodity.id}`}>Description</Label>
              <Input
                id={`description-${commodity.id}`}
                placeholder="Brief description of the goods"
                value={commodity.description}
                onChange={(e) =>
                  handleCommodityChange(
                    commodity.id,
                    "description",
                    e.target.value
                  )
                }
              />
            </div>
            {commodities.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                onClick={() => handleRemoveCommodity(commodity.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
