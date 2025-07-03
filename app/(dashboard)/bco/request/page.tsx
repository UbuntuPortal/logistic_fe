import MessageBar from "@/components/bco/MessageBar";
import RequestsTable from "./RequestsTable";
// import RequestsTable from "@/components/bco/RequestsTable";

const Request = () => {
  return (
    <div className="p-4 pt-20 md:h-screen flex flex-col w-full gap-4 bg-gray-50">
      <div className="flex justify-end">
        <button className="bg-[#A5C4D4] hover:bg-[#547485] text-white px-5 py-2">
          ADD A REQUEST
        </button>
      </div>

      <div className="flex-1 w-full bg-white rounded-xl shadow-md overflow-hidden">
        <RequestsTable />
      </div>

      <div className="md:h-fit w-full bg-white rounded-xl shadow-md px-4 py-2">
        <MessageBar />
      </div>
    </div>
  );
};

export default Request;
