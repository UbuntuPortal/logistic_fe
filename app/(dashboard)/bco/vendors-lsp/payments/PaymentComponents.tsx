import Image from "next/image";
import { shipmentDetails, vendorPaymentsData } from "../vendorData";

export const ShippingDetails = () => {
  return (
    <div className="rounded-xl bg-[#8BC5E326]/15">
      <div className="grid grid-cols-10 gap-4">
        <div className="col-span-10 grid grid-cols-2 gap-4 p-4 md:col-span-8 md:grid-cols-3 md:p-6">
          {shipmentDetails.map(detail => (
            <div key={detail.id}>
              <div className="flex items-center gap-1 md:gap-2">
                {detail.icon}
                <p className="text-xs font-semibold text-[#000000] md:text-sm">
                  {detail.title}
                </p>
              </div>
              <p className="text-sm font-bold md:text-lg">{detail.content}</p>
            </div>
          ))}
        </div>
        <div className="col-span-2 hidden p-2 text-white md:block">
          <Image
            src="/payment-vector.png"
            className="h-full w-full object-cover"
            width={100}
            height={100}
            alt="card background"
          />
        </div>
      </div>
    </div>
  );
};

export const PaymentsData = () => {
  return (
    <div className="my-6">
      <div className="flex items-center gap-4 md:gap-10">
        <h3 className="cursor-pointer text-xs font-normal hover:underline md:text-sm">
          Shipment Overview
        </h3>
        <h3 className="cursor-pointer text-xs font-bold underline hover:underline md:text-sm">
          Vendors Payments
        </h3>
        <h3 className="cursor-pointer text-xs font-normal hover:underline md:text-sm">
          Invoice
        </h3>
        <h3 className="cursor-pointer text-xs font-normal hover:underline md:text-sm">
          Documents
        </h3>
      </div>

      <div className="mt-6">
        <table className="w-full">
          <thead>
            <tr className="rounded-xl bg-[#8BC5E326]/15 p-2 text-sm font-normal text-[#000000]">
              <th className="rounded-l-xl p-2 py-4 text-left font-normal">
                Services
              </th>
              <th className="py-2 text-left font-normal">Amount</th>
              <th className="py-2 text-left font-normal">Vendor</th>
              <th className="py-2 text-left font-normal">Status</th>
              <th className="hidden py-2 text-left font-normal md:block">
                Trade Force
              </th>
              <th className="rounded-r-xl py-2 text-left font-normal md:rounded-none">
                Date
              </th>
              <th className="hidden rounded-r-xl py-2 text-left font-normal md:block"></th>
            </tr>
          </thead>
          <tbody>
            {vendorPaymentsData.map(data => (
              <tr
                key={data.id}
                className="border-b-2 border-[#4299FF] text-sm font-normal text-[#000000]"
              >
                <td className="py-4 text-left text-xs md:text-sm">
                  {data.services}
                </td>
                <td className="py-4 text-left text-xs md:text-sm">
                  {data.amount}
                </td>
                <td className="py-4 text-left text-xs md:text-sm">
                  {data.vendor.length > 15
                    ? data.vendor.substring(0, 15) + "..."
                    : data.vendor}
                </td>
                <td>
                  <h6
                    className={`inline-block rounded-xl px-2 py-1 text-left text-xs ${
                      data.status === "Pending"
                        ? "bg-[#FB5B0126]/15 text-[#FB5B01]"
                        : "bg-[#81D17C33]/20 text-[#81D17C]"
                    }`}
                  >
                    {data.status}
                  </h6>
                </td>
                <td className="hidden py-4 text-center md:block">
                  <Image
                    src={data.force}
                    height={20}
                    width={20}
                    alt="force icon"
                  />
                </td>
                <td className="py-4 text-left text-xs md:text-sm">
                  {data.paymentDate}
                </td>
                <td className="hidden py-4 text-left text-xs md:block md:text-sm">
                  ...
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
