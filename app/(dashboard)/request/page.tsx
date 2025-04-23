import { Requests, Messages } from "./RequestComponents";

const Request = () => {
  return (
    <div className="mt-20 p-4 flex items-start flex-col lg:flex-row w-full gap-2 lg:gap-6">
      <div className="w-full lg:w-[70%] bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <Requests />
      </div>
      <div className="w-full lg:w-[30%] bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <Messages />
      </div>
    </div>
  );
};

export default Request;
