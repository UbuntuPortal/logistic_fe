import { Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function WorkflowUI() {
  return (
    <div className="mt-10 min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <Tabs defaultValue="workflows" className="w-full">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <TabsList className="h-auto w-auto space-x-6 border-b bg-transparent p-0">
                <TabsTrigger
                  value="workflows"
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium text-sky-400 data-[state=active]:border-b-2 data-[state=active]:border-sky-400 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Workflows
                </TabsTrigger>
                <TabsTrigger
                  value="draft"
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium text-gray-500 data-[state=active]:border-b-2 data-[state=active]:border-sky-400 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Draft
                </TabsTrigger>
                <TabsTrigger
                  value="archeive"
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium text-gray-500 data-[state=active]:border-b-2 data-[state=active]:border-sky-400 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Archeive
                </TabsTrigger>
              </TabsList>
              <h1 className="text-lg font-medium text-gray-700">
                UPL Workflows
              </h1>
            </div>
            <Dialog>
              <DialogTrigger className="flex items-center justify-center rounded-md bg-blue-300 p-2">
                <Plus className="mr-1 h-4 w-4" /> Add Workflow
              </DialogTrigger>
              <DialogContent>
                <DialogHeader className="items-center">
                  <DialogTitle>Workflow Details</DialogTitle>
                  <DialogDescription>Create a new workflow</DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="Newworkflow">
                  <TabsList>
                    <TabsTrigger value="Description">Description</TabsTrigger>
                    <TabsTrigger value="Shipment">Shipment</TabsTrigger>
                    <TabsTrigger value="ModeandType">Mode & Type</TabsTrigger>
                    <TabsTrigger value="AddOn">AddOn</TabsTrigger>
                  </TabsList>
                  <TabsContent value="Description">
                    <form className="space-y-2">
                      <Label htmlFor="name"> Workflow Name</Label>
                      <Input id="name" placeholder="Workflow Name" />
                      <div></div>
                      <Label htmlFor="description"> Workflow Description</Label>
                      <Input
                        id="description"
                        placeholder="Workflow Description"
                      />
                    </form>
                  </TabsContent>
                  <TabsContent value="Shipment">
                    <form className="space-y-2">
                      <Label>Shipment Duration</Label>
                      <Select>
                        <SelectTrigger className="w-[300px]">
                          <SelectValue placeholder="Shipment Duration" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Duration</SelectLabel>
                            <SelectItem value="apple">2 Month</SelectItem>
                            <SelectItem value="banana">2 Month</SelectItem>
                            <SelectItem value="blueberry">2 Month</SelectItem>
                            <SelectItem value="grapes">2 Month</SelectItem>
                            <SelectItem value="pineapple">2 Month</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <div></div>
                      <Label>Total Anticipated Amount</Label>
                      <Input
                        type="amount"
                        placeholder="$ Total Anticipated Amount "
                      />
                    </form>
                  </TabsContent>
                  <TabsContent value="ModeandType">Mode and Type</TabsContent>
                  <TabsContent value="AddOn">Add On</TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>

            {/* <Link href="/workflows/create">
              <Button className="bg-sky-200 hover:bg-sky-300 text-sky-700 rounded-md">
                <Plus className="h-4 w-4 mr-1" /> Add Workflow
              </Button>
            </Link> */}
          </div>

          <TabsContent value="workflows">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card className="col-span-1 rounded-lg border-0 bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-center text-xl font-medium text-gray-700">
                  My Workflows
                </h2>

                <div className="space-y-4">
                  {[
                    "EXPORT (AIRFREIGHT) MOROCCO",
                    "EXPORT (AIRFREIGHT) NIGERIA",
                    "EXPORT (AIRFREIGHT) EGYPT",
                    "EXPORT (AIRFREIGHT) ALGERIA",
                  ].map((workflow, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border-b pb-3"
                    >
                      <span className="font-medium text-blue-600">
                        {workflow}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600">
                        Specified Workflow
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="col-span-1 overflow-hidden rounded-lg border border-blue-400 bg-white p-0 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between border-b p-4">
                  <span className="font-medium">Export</span>
                  <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600">
                    SPECIFIED WORKFLOW
                  </span>
                </div>

                <div className="border-b p-4">
                  <div className="mb-1 font-medium">Sugar Imports</div>
                  <div className="mb-4 text-xs text-gray-500">
                    Specified workflow type
                  </div>

                  <div className="flex space-x-4">
                    <span className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-800">
                      Trade FINANCE
                    </span>
                    <span className="rounded bg-blue-100 px-3 py-1 text-sm text-blue-800">
                      SEA FREIGHT FCL
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b p-4">
                  <span className="font-medium">Import</span>
                  <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600">
                    SPECIFIED WORKFLOW
                  </span>
                </div>

                <div className="border-b p-4">
                  <div className="mb-1 font-medium">Sugar Imports</div>
                  <div className="mb-4 text-xs text-gray-500">
                    Specified workflow type
                  </div>

                  <div className="flex space-x-4">
                    <span className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-800">
                      Trade FINANCE
                    </span>
                    <span className="rounded bg-blue-100 px-3 py-1 text-sm text-blue-800">
                      SEA FREIGHT FCL
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b p-4">
                  <span className="font-medium">Export</span>
                  <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600">
                    SPECIFIED WORKFLOW
                  </span>
                </div>

                <div className="p-4">
                  <div className="mb-1 font-medium">Sugar Imports</div>
                  <div className="mb-4 text-xs text-gray-500">
                    Specified workflow type
                  </div>

                  <div className="flex space-x-4">
                    <span className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-800">
                      Trade FINANCE
                    </span>
                    <span className="rounded bg-blue-100 px-3 py-1 text-sm text-blue-800">
                      SEA FREIGHT FCL
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="draft">
            <div className="p-4 text-center text-gray-500">
              No draft workflows available.
            </div>
          </TabsContent>

          <TabsContent value="archeive">
            <div className="p-4 text-center text-gray-500">
              No archived workflows available.
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
