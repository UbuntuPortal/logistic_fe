import { MoveRightIcon, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export default function WorkflowUI() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <Tabs defaultValue="workflows" className="w-full">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <TabsList className="h-auto w-auto space-x-6 bg-transparent p-0">
                <TabsTrigger
                  value="workflows"
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium text-gray-500 data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-blue-300 data-[state=active]:underline data-[state=active]:shadow-none"
                >
                  Workflows
                </TabsTrigger>
                <TabsTrigger
                  value="draft"
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium text-gray-500 data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-blue-300 data-[state=active]:underline data-[state=active]:shadow-none"
                >
                  Draft
                </TabsTrigger>
                <TabsTrigger
                  value="archeive"
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium text-gray-500 data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-blue-300 data-[state=active]:underline data-[state=active]:shadow-none"
                >
                  Archeive
                </TabsTrigger>
              </TabsList>
              <h1 className="pt-2 text-lg font-bold text-[#5F6C72]">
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
                    <form className="space-y-6">
                      <div>
                        <Label htmlFor="name"> Workflow Name</Label>
                        <Input id="name" placeholder="Workflow Name" />
                      </div>
                      <div></div>
                      <div>
                        <Label htmlFor="description">
                          Workflow Description
                        </Label>
                        <Input
                          id="description"
                          placeholder="Workflow Description"
                        />
                      </div>
                      <Button>
                        Next <MoveRightIcon />
                      </Button>
                    </form>
                  </TabsContent>
                  <TabsContent value="Shipment">
                    <form className="space-y-6">
                      <div>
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
                      </div>
                      <div></div>
                      <div>
                        <Label>Total Anticipated Amount</Label>
                        <Input
                          type="amount"
                          placeholder="Total Anticipated Amount "
                        />
                      </div>
                      <Button>
                        {" "}
                        Next <MoveRightIcon />
                      </Button>
                    </form>
                  </TabsContent>
                  <TabsContent value="ModeandType">
                    <form className="space-y-6">
                      <div>
                        <Label>Shipment Type</Label>
                        <div className="flex gap-4">
                          <div className="space-x-2">
                            <label htmlFor="import">Import</label>
                            <Checkbox id="import" />
                          </div>
                          <div className="space-x-2">
                            <label htmlFor="export">Export</label>
                            <Checkbox id="export" />
                          </div>
                        </div>
                      </div>
                      <div>
                        <Select>
                          <SelectTrigger className="w-[300px]">
                            <SelectValue placeholder="Please Select a Duration" />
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
                      </div>
                      <div>
                        <Label>Shipment Mode</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-x-2">
                            <label htmlFor="air">Air Freight</label>
                            <Checkbox id="air" />
                          </div>
                          <div className="space-x-2">
                            <label htmlFor="land">Land Freight</label>
                            <Checkbox id="land" />
                          </div>
                          <div className="space-x-2">
                            <label htmlFor="seafcl">Sea FCL</label>
                            <Checkbox id="seafcl" />
                          </div>
                          <div className="space-x-2">
                            <label htmlFor="sealcl">Sea LCL</label>
                            <Checkbox id="sealcl" />
                          </div>
                        </div>
                      </div>
                      <Button>
                        Next <MoveRightIcon />
                      </Button>
                    </form>
                  </TabsContent>
                  <TabsContent value="AddOn">
                    <form className="space-y-4">
                      <div className="space-x-2">
                        <Checkbox id="tradefinance" />
                        <label htmlFor="tradefinance">Trade Finance</label>
                      </div>
                      <div className="space-x-2">
                        <Checkbox id="insurance" />
                        <label htmlFor="insurance">Insurance</label>
                      </div>
                      <div className="space-x-2">
                        <Checkbox id="premium" />
                        <label htmlFor="premium">Premium Support</label>
                      </div>
                      <Button>Submit</Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          <TabsContent value="workflows">
            <div className="flex justify-around">
              <Card className="col-span-1 h-max rounded-lg border-0 bg-white p-6 shadow-md">
                <h2 className="mb-6 py-2 text-center text-xl font-bold text-[#5F6C72] underline">
                  My Workflows
                </h2>

                <div className="space-y-4 py-4">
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
                      <span className="px-2 font-bold text-[#1D607F] underline">
                        {workflow}
                      </span>
                      <span className="mx-6 rounded-3xl bg-blue-100 px-2 py-1 text-xs text-[#464255]">
                        Specified Workflow
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="flex flex-col bg-none">
                <Dialog>
                  <DialogTrigger asChild>
                    <Card className="m-2 cursor-pointer rounded-lg bg-white p-3 hover:border-2 hover:border-black">
                      <div className="flex items-center justify-between p-4">
                        <span className="rounded-3xl bg-blue-100 px-3 py-1 font-medium hover:border hover:border-black">
                          Export
                        </span>
                        <span className="text-md px-2 py-1 text-[#1D607F] hover:font-bold">
                          SPECIFIED WORKFLOW
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="mb-1 font-bold">Sugar Imports</div>
                        <div className="mb-4 text-xs text-gray-500">
                          Specified workflow type
                        </div>

                        <div className="flex justify-around space-x-4">
                          <span className="rounded-3xl border bg-amber-100 px-3 py-1 text-sm text-amber-800 hover:border-black">
                            Trade FINANCE
                          </span>
                          <span className="rounded-3xl border bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:border-black">
                            SEA FREIGHT FCL
                          </span>
                        </div>
                      </div>
                    </Card>
                  </DialogTrigger>
                  <DialogTrigger asChild>
                    <Card className="m-2 cursor-pointer rounded-lg bg-white p-3 hover:border-2 hover:border-black">
                      <div className="flex items-center justify-between p-4">
                        <span className="rounded-3xl bg-blue-100 px-3 py-1 font-medium hover:border hover:border-black">
                          Export
                        </span>
                        <span className="text-md px-2 py-1 text-[#1D607F] hover:font-bold">
                          SPECIFIED WORKFLOW
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="mb-1 font-bold">Sugar Imports</div>
                        <div className="mb-4 text-xs text-gray-500">
                          Specified workflow type
                        </div>

                        <div className="flex justify-around space-x-4">
                          <span className="rounded-3xl border bg-amber-100 px-3 py-1 text-sm text-amber-800 hover:border-black">
                            Trade FINANCE
                          </span>
                          <span className="rounded-3xl border bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:border-black">
                            SEA FREIGHT FCL
                          </span>
                        </div>
                      </div>
                    </Card>
                  </DialogTrigger>
                  <DialogTrigger asChild>
                    <Card className="m-2 cursor-pointer rounded-lg bg-white p-3 hover:border-2 hover:border-black">
                      <div className="flex items-center justify-between p-4">
                        <span className="rounded-3xl bg-blue-100 px-3 py-1 font-medium hover:border hover:border-black">
                          Export
                        </span>
                        <span className="text-md px-2 py-1 text-[#1D607F] hover:font-bold">
                          SPECIFIED WORKFLOW
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="mb-1 font-bold">Sugar Imports</div>
                        <div className="mb-4 text-xs text-gray-500">
                          Specified workflow type
                        </div>

                        <div className="flex justify-around space-x-4">
                          <span className="rounded-3xl border bg-amber-100 px-3 py-1 text-sm text-amber-800 hover:border-black">
                            Trade FINANCE
                          </span>
                          <span className="rounded-3xl border bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:border-black">
                            SEA FREIGHT FCL
                          </span>
                        </div>
                      </div>
                    </Card>
                  </DialogTrigger>
                  <DialogContent className="my-6 p-6 sm:max-w-md">
                    <div className="mb-8 grid grid-cols-2 gap-6">
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span>📦</span> {/*  will add icon later */}
                          <span className="text-sm text-gray-600">
                            Shipment duration
                          </span>
                        </div>
                        <p className="text-lg font-bold">15 days</p>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span>⭕</span> {/*  will add icon later */}
                          <span className="text-sm text-gray-600">
                            Total anticipated Amount
                          </span>
                        </div>
                        <p className="text-lg font-bold">4000$</p>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span>🔄</span> {/* will add icon later*/}
                          <span className="text-sm text-gray-600">
                            Shipment Mode
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-1 text-blue-800">
                          Air Freight <span className="ml-1">✓</span>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <span>📄</span> {/* will add icon later */}
                          <span className="text-sm text-gray-600">
                            Shipment Type
                          </span>
                        </div>
                        <p className="font-bold">Export</p>
                      </div>
                    </div>

                    <div className="mb-6">
                      <h3 className="mb-2 font-medium text-gray-800">
                        Add ons
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <div className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-100 px-2 py-1 text-blue-800">
                          trade finance <span className="ml-1">✓</span>
                        </div>
                        <div className="inline-flex items-center gap-1 rounded border border-gray-200 bg-gray-100 px-2 py-1 text-gray-800">
                          insurance
                        </div>
                        <div className="inline-flex items-center gap-1 rounded border border-gray-200 bg-gray-100 px-2 py-1 text-gray-800">
                          premium support
                        </div>
                      </div>
                    </div>

                    <div className="mb-6 rounded-lg bg-blue-50 p-4">
                      <div className="mb-4 flex justify-center border-b border-blue-100 pb-2">
                        <div className="mr-4 border-b-2 border-black pb-2 font-bold">
                          Logistics Steps
                        </div>
                        <div className="text-gray-600">Finance Steps</div>
                      </div>

                      <div className="relative space-y-6">
                        <div className="absolute bottom-0 left-3 top-4 w-px bg-blue-200"></div>

                        <div className="flex">
                          <div className="relative">
                            <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-blue-200">
                              <div className="h-2 w-2 rounded-full bg-blue-400"></div>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="font-medium">Logistics Step Name</p>
                            <p className="text-sm text-gray-500">
                              Step Description
                            </p>
                          </div>
                        </div>

                        <div className="flex">
                          <div className="relative">
                            <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-blue-200">
                              <div className="h-2 w-2 rounded-full bg-blue-400"></div>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="font-medium">Logistics Step Name</p>
                            <p className="text-sm text-gray-500">
                              Step Description
                            </p>
                          </div>
                        </div>

                        <div className="flex">
                          <div className="relative">
                            <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-blue-200">
                              <div className="h-2 w-2 rounded-full bg-blue-400"></div>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="font-medium">Logistics Step Name</p>
                            <p className="text-sm text-gray-500">
                              Step Description
                            </p>
                          </div>
                        </div>

                        <div className="flex">
                          <div className="relative">
                            <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-blue-200">
                              <div className="h-2 w-2 rounded-full bg-blue-400"></div>
                            </div>
                          </div>
                          <div className="ml-4">
                            <p className="font-medium">Logistics Step Name</p>
                            <p className="text-sm text-gray-500">11:25 AM</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <DialogFooter className="sm:justify-center">
                      <DialogClose asChild>
                        <button className="w-full rounded-lg bg-blue-400 py-2 text-sm font-medium uppercase text-white hover:bg-blue-500">
                          Apply Workflow
                        </button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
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
