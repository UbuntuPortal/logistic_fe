import Image from "next/image";
import { shipmentsData, messageData } from "./shipmentsData";
import StarRating from "./StarRating";

export const ShipmentsDetail = () => {
  return (
    <div className="space-y-4 text-[#323F4B]">
      <h3 className="font-semibold">Requests {`(${shipmentsData.length})`}</h3>
      {shipmentsData.map(
        ({ id, name, date, room, star, quantity, weight, price, avatar }) => (
          <div
            key={id}
            className="flex flex-col items-start justify-between space-y-4 border-b py-2 md:flex-row md:items-center md:space-x-4 md:space-y-0 lg:border-none"
          >
            <div className="flex items-start space-x-3">
              <Image
                src={avatar}
                alt={name}
                width={40}
                height={40}
                className="rounded-full"
              />
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h6 className="font-poppins text-sm font-semibold">{name}</h6>
                  <StarRating rating={star} />
                </div>
                <p className="text-xs text-[#7B8794]">{date}</p>
                <p className="inline-block rounded-full bg-[#F5F7FA] p-1 text-xs font-semibold">
                  {room}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div>
                <p className="text-xs font-medium text-[#9BA9BB]">Quantity</p>
                <p className="text-sm font-bold text-[#192A3E]">
                  {quantity} Package
                </p>
              </div>

              <div className="md:border-l md:pl-3">
                <p className="text-xs font-medium text-[#9BA9BB]">Weight</p>
                <p className="text-sm font-bold text-[#192A3E]">{weight} Kg</p>
              </div>

              <div className="md:border-l md:pl-3">
                <p className="text-xs font-medium text-[#9BA9BB]">Price</p>
                <p className="text-sm font-bold text-[#192A3E]">${price}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button className="text-xs font-semibold text-[#1F2933] transition-all hover:text-[#DA127D]">
                Decline
              </button>
              <button className="rounded border border-[#DA127D] px-3 py-1 text-xs font-semibold text-[#DA127D] transition-all hover:bg-[#DA127D] hover:text-white">
                Accept
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export const ShipmetsNotification = () => {
  return (
    <div className="space-y-4 text-[#323F4B]">
      <h3 className="font-semibold"></h3>
      {messageData.map(({ id, name, message, time, status, avatar }) => (
        <div
          key={id}
          className="flex cursor-pointer items-center space-x-2 rounded-md p-2 transition-all hover:bg-[#F5F7FA]"
        >
          <div className="relative">
            {status === "unread" && (
              <div className="absolute -left-3 top-4 h-2 w-2 rounded-full bg-[#BA2525]"></div>
            )}
            <div className="h-10 w-10 overflow-hidden rounded-full shadow-sm">
              <Image
                src={avatar}
                alt={name}
                width={30}
                height={30}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="w-full space-y-1">
            <div className="flex items-center justify-between">
              <h6 className="text-sm font-medium text-[#1F2933]">{name}</h6>
              <p className="text-xs font-normal text-[#7B8794]">{time}</p>
            </div>
            <p
              className={`text-xs ${
                status === "unread"
                  ? "font-semibold text-[#52606D]"
                  : "font-normal text-[#7B8794]"
              }`}
            >
              {message.length > 30 ? message.substring(0, 30) + "..." : message}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
