import Image from "next/image";
import { requestData } from "./requestData";
import StarRating from "./StarRating";

export const Requests = () => {
  return (
    <div className="text-[#323F4B]">
      <h3 className="font-semibold">Requests {`(${requestData.length})`}</h3>
      {requestData.map(
        ({ id, name, date, room, star, quantity, weight, price, avatar }) => (
          <div
            key={id}
            className="flex items-center justify-between space-x-4 py-2"
          >
            <div className="flex items-start">
              <Image
                src={avatar}
                alt={name}
                width={30}
                height={30}
                className="rounded-full"
              />
              <div className="space-x-2">
                <div className="flex items-center space-x-2">
                  <h6 className="font-poppins text-xs font-semibold pl-2">
                    {name}
                  </h6>
                  <StarRating rating={star} />
                </div>
                <p className="text-xs font-normal">{date}</p>
                <p className="font-semibold text-xs bg-[#F5F7FA] p-1 rounded-full inline-block">
                  {room}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-[#9BA9BB]">Quantity</p>
              <p className="text-xs font-bold text-[#192A3E]">
                {quantity} Package
              </p>
            </div>
            <div className="border-l border-[#E1E5EA] pl-3">
              <p className="text-xs font-medium text-[#9BA9BB]">Weight</p>
              <p className="text-xs font-bold text-[#192A3E]">{weight} Kg</p>
            </div>
            <div className="border-l border-[#E1E5EA] pl-3">
              <p className="text-xs font-medium text-[#9BA9BB]">Price</p>
              <p className="text-xs font-bold text-[#192A3E]">${price}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-xs font-semibold text-[#1F2933] hover:text-[#DA127D] transition-all">
                Decline
              </button>
              <button className="border border-[#DA127D] text-[#DA127D] font-semibold text-xs rounded-sm px-4 py-2 hover:bg-[#DA127D] hover:text-white transition-all">
                Accept
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
};
