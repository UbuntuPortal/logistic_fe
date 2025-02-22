import Image from "next/image";
import { vendorTableData } from "./vendorData";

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

export const VendorTable = () => {
  return (
    <div className="mt-8">
      <table className="table-fixed h-auto w-full mt-2 bg-[#FFFFFF]">
        <thead>
          <tr className="border-b border-[#F2F2F2] text-[#000000]">
            <th className="text-left px-4 py-6 font-semibold w-1/12 bg-[#FFFFFF]">
              <input
                type="checkbox"
                id="select"
                title="Select all"
                className="w-4 h-4"
              />
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 rounded-tl-xl md:rounded-none font-semibold text-xs md:font-bold bg-[#FFFFFF] md:bg-transparent">
              Invoice ID
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs md:font-bold bg-[#FFFFFF] md:bg-transparent">
              Date
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 rounded-tr-xl md:rounded-none font-semibold text-xs md:font-bold bg-[#FFFFFF] md:bg-transparent">
              Name
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 rounded-tl-xl md:rounded-none  font-semibold text-xs md:font-bold bg-[#FFFFFF] md:bg-transparent">
              Service
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs md:font-bold bg-[#FFFFFF] md:bg-transparent">
              N of days
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 rounded-tr-xl md:rounded-none font-semibold text-xs md:font-bold bg-[#FFFFFF] md:bg-transparent">
              Due
            </th>
          </tr>
        </thead>
        <tbody className="scrollbar-hide">
          {vendorTableData.map(
            ({ invoiceID, date, name, service, days, due }) => (
              <tr
                key={invoiceID}
                className="border-b border-[#F2F2F2] text-xs font-bold font-poppins text-[#000000] scrollbar-hide"
              >
                <td className="text-left px-4 py-4 font-semibold w-1/12 bg-[#FFFFFF]">
                  <input
                    type="checkbox"
                    id="select"
                    title="Select all"
                    className="w-4 h-4"
                  />
                </td>
                <td className="text-left py-4 bg-[#FFFFFF] text-[#0B63F8]">
                  {invoiceID}
                </td>
                <td className="text-left py-4 bg-[#FFFFFF]">{date}</td>
                <td className="text-left py-4 bg-[#FFFFFF]">{name}</td>
                <td className="text-left py-4 bg-[#FFFFFF]">{service}</td>
                <td className="text-left py-4 bg-[#FFFFFF]">{days}</td>
                <td className="text-left py-4 bg-[#FFFFFF]">{due}%</td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
};
