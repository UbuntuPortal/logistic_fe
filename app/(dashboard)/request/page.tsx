import { Requests, Messages } from "./RequestComponents";

const Request = () => {
  return (
    <div className="flex items-start flex-col md:flex-row w-full gap-2 md:gap-6">
      <div className="w-full md:w-[70%] bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <Requests />
      </div>
      <div className="w-full md:w-[30%] bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <Messages />
      </div>
    </div>
  );
};

export default Request;
