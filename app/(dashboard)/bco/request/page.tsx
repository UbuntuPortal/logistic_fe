import MessageBar from "@/components/bco/MessageBar";
import RequestsTable from "./RequestsTable";
import MultiStepDialog from "./muilti-steps";
// import RequestsTable from "@/components/bco/RequestsTable";

const BcoRequest = () => {
  return (
    <div className="flex h-screen w-full flex-col gap-4 bg-gray-50 p-4">
      <div className="flex justify-end">
        {/*
          Wrap the button with the Dialog component.
          The MultiStepDialog will now control the button's behavior.
        */}
        <MultiStepDialog />
      </div>

      <div className="w-full flex-1 overflow-hidden rounded-xl bg-white shadow-md">
        <RequestsTable />
      </div>

      <div className="w-full rounded-xl bg-white px-4 py-2 shadow-md md:h-fit">
        <MessageBar />
      </div>
    </div>
  );
};

export default BcoRequest;
