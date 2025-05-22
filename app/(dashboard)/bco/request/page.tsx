import MessageBar from "@/components/bco/MessageBar";
import RequestsTable from "./RequestsTable";

const Request = () => {
  return (
    <div className="mt-20 p-4 flex flex-col w-full gap-2 lg:gap-0 bg-red-500">
      <div className="w-full  bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <RequestsTable />
      </div>

      <div className="w-full bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <MessageBar />
      </div>
    </div>
  );
};

export default Request;
