import MessageBar from "@/components/bco/MessageBar";
import RequestsTable from "./RequestsTable";
// import RequestsTable from "@/components/bco/RequestsTable";

const Request = () => {
  return (
    <div className="pt-20 p-4 h-screen flex flex-col w-full gap-4 bg-gray-50">
      {/* Table section - takes up most of the screen */}
      <div className="flex-1 w-full bg-white rounded-xl shadow-md overflow-hidden">
        <RequestsTable />
      </div>

      {/* Message bar section - fixed height at bottom */}
      <div className="h-32 w-full bg-white rounded-xl shadow-md p-4">
        <MessageBar />
      </div>
    </div>
  );
};

export default Request;
