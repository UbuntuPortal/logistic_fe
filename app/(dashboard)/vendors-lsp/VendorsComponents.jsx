import Image from "next/image";

export const VendorsButton = () => {
  return (
    <button className="float-right bg-[#A5C4D4] hover:bg-[#6d95a9] text-black rounded-md px-6 py-4 flex items-center justify-center space-x-2">
      <Image src="/plus.png" width={20} height={20} alt="plus sign" />
      <h6 className="font-bold">Add Vendor</h6>
    </button>
  );
};

export const VendorForm = () => {
  return (
    <form className="mt-24 space-y-4 font-poppins">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            Name
          </label>
          <input
            type="text"
            placeholder="Enter Name"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none focus:ring-1 focus:ring-[#F68521]"
          />
        </div>
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            ID
          </label>
          <input
            type="text"
            placeholder="Enter ID"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none focus:ring-1 focus:ring-[#F68521]"
          />
        </div>
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            Service
          </label>
          <input
            type="text"
            placeholder="Service"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none focus:ring-1 focus:ring-[#F68521]"
          />
        </div>
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            Date
          </label>
          <input
            type="text"
            placeholder="Date"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none focus:ring-1 focus:ring-[#F68521]"
          />
        </div>
      </div>
    </form>
  );
};
