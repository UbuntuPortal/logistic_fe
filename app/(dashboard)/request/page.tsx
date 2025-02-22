import { Requests } from "./RequestComponents";

const Request = () => {
  return (
    <div className="flex flex-col md:flex-row w-full gap-2 md:gap-6 h-auto">
      <div className="w-full md:w-[70%] bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <Requests />
      </div>
      <div className="w-full md:w-[30%] bg-[#FFFFFF] rounded-xl shadow-md p-4">
        <Requests />
      </div>
    </div>
  );
};

export default Request;
