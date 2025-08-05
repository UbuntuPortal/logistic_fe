import { ShipmentsDetail, ShipmetsNotification } from "./ShipmentsComponents";

const Shipments = () => {
  return (
    <div className="flex w-full flex-col items-start gap-2 lg:flex-row lg:gap-6">
      <div className="w-full rounded-xl bg-[#FFFFFF] p-4 shadow-md lg:w-[70%]">
        <ShipmentsDetail />
      </div>
      <div className="w-full rounded-xl bg-[#FFFFFF] p-4 shadow-md lg:w-[30%]">
        <ShipmetsNotification />
      </div>
    </div>
  );
};

export default Shipments;
