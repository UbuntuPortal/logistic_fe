"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import StarRating from "@/components/shared/StarRating";

// Data from shipmentsData.ts
const shipmentsData = [
  {
    name: "Lisa Jerardo",
    date: "April 10th - May 17th",
    room: "Quail Room",
    star: 4.1,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 1,
    avatar: "/requests-avatars/request-avatar1.png",
  },
  {
    name: "Orlando Diggs",
    date: "April 14th - June 30th",
    room: "Canary Room",
    star: 3.2,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 2,
    avatar: "/requests-avatars/request-avatar2.png",
  },
  {
    name: "Andi Lane",
    date: "May 16th - July 4th",
    room: "Bluejay Room",
    star: 4.4,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 3,
    avatar: "/requests-avatars/request-avatar3.png",
  },
  {
    name: "Eva Leroy",
    date: "July 7th - July 12th",
    room: "Quail Room",
    star: 5,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 4,
    avatar: "/requests-avatars/request-avatar4.png",
  },
  {
    name: "Andi Lane",
    date: "May 16th - July 4th",
    room: "Bluejay Room",
    star: 4.4,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 5,
    avatar: "/requests-avatars/request-avatar3.png",
  },
  {
    name: "Orlando Diggs",
    date: "April 14th - June 30th",
    room: "Canary Room",
    star: 3.2,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 6,
    avatar: "/requests-avatars/request-avatar2.png",
  },
  {
    name: "Eva Leroy",
    date: "July 7th - July 12th",
    room: "Quail Room",
    star: 5,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 7,
    avatar: "/requests-avatars/request-avatar4.png",
  },
  {
    name: "Andi Lane",
    date: "May 16th - July 4th",
    room: "Bluejay Room",
    star: 4.4,
    quantity: 10,
    weight: 55,
    price: 550.99,
    id: 8,
    avatar: "/requests-avatars/request-avatar3.png",
  },
];

const Shipments = () => {
  const router = useRouter();

  const handleCreateShipment = () => {
    router.push("/bco/shipments/create");
  };

  return (
    <div className="w-full space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#323F4B]">Shipments</h1>
          <p className="text-sm text-[#7B8794]">All your shipment bookings</p>
        </div>
        <button
          onClick={handleCreateShipment}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90"
        >
          + Create Shipment
        </button>
      </div>

      {/* Rest of the shipments table code remains the same... */}
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button className="border-b-2 border-primary px-1 py-2 text-sm font-medium text-primary">
            All Shipments
          </button>
          <button className="px-1 py-2 text-sm font-medium text-[#7B8794] hover:text-[#323F4B]">
            In Progress
          </button>
          <button className="px-1 py-2 text-sm font-medium text-[#7B8794] hover:text-[#323F4B]">
            Completed
          </button>
          <button className="px-1 py-2 text-sm font-medium text-[#7B8794] hover:text-[#323F4B]">
            Archived
          </button>
        </nav>
      </div>

      {/* Filter Button */}
      <div className="flex justify-end">
        <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-[#323F4B] transition-colors hover:bg-gray-50">
          Filter shipments
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Booking ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Customer Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Commodity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Origin
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Destination
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Shipment Type / Mode
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#7B8794]">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {shipmentsData.map((shipment, index) => (
              <tr key={shipment.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-[#323F4B]">
                  {String(100000 + index + 13).slice(0, 6)}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex items-center">
                    <Image
                      src={shipment.avatar}
                      alt={shipment.name}
                      width={32}
                      height={32}
                      className="mr-3 rounded-full"
                    />
                    <div>
                      <div className="text-sm font-medium text-[#323F4B]">
                        {shipment.name}
                      </div>
                      <div className="flex items-center space-x-1">
                        <StarRating rating={shipment.star} />
                        <span className="text-xs text-[#7B8794]">
                          {shipment.star}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-[#323F4B]">
                  {shipment.room}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-[#7B8794]">
                  {shipment.date.split(" - ")[0]}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-[#7B8794]">
                  {shipment.date.split(" - ")[1]}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex space-x-2">
                    <span className="inline-flex rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-800">
                      EXPORT
                    </span>
                    <span className="inline-flex rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
                      {index % 2 === 0 ? "LAND FREIGHT" : "SEA FREIGHT_LCL"}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                      index % 3 === 0
                        ? "bg-yellow-100 text-yellow-800"
                        : index % 3 === 1
                          ? "bg-gray-100 text-gray-800"
                          : "bg-green-100 text-green-800"
                    }`}
                  >
                    {index % 3 === 0
                      ? "AWAITING WORKFLOW"
                      : index % 3 === 1
                        ? "DRAFT"
                        : "COMPLETED"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Shipments;
