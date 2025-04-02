import Image from "next/image";

export const AddVendorHeader = () => {
  return (
    <div className="w-[100%] bg-[#A5C4D4] px-10 py-4 h-[10vh] md:h-[5vh] lg:h-[10vh]">
      <Image
        src="/ubuntu-logo.png"
        width={100}
        height={100}
        alt="Ubuntu Logo"
      />
    </div>
  );
};

export const AddVendorSideNav = () => {
  return (
    <div className="absolute inset-0 bg-[#000000]/40 flex py-4 md:py-20 justify-center text-white">
      <div>
        <h1 className="font-bold text-2xl underline">Add a Vendor</h1>
        <h6 className="text-xs font-normal font-Be_Vietnam_Pro">
          Create a new vendor profile
        </h6>
        <div className="my-8 md:my-16 text-left flex items-center gap-3">
          <div className="h-14 w-1 flex flex-col rounded-full border-none">
            <div className="h-1/2 bg-[#A5C4D4]"></div>
            <div className="h-1/2 bg-white"></div>
          </div>
          <div className="flex flex-col items-start gap-3 font-Be_Vietnam_Pro">
            <div className="flex items-center gap-1">
              <Image src="/book.png" width={13} height={13} alt="nav icon" />
              <h6 className="font-normal text-xs">Vendor Details</h6>
            </div>
            <div className="flex items-center gap-1 text-[#969BA0]">
              <Image src="/book.png" width={13} height={13} alt="nav icon" />
              <h6 className="font-normal text-xs">Finance Info</h6>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AddVendorForm = () => {
  return (
    <div className="pl-10 md:pl-28 pr-10 py-4">
      <p className="font-normal text-xs text-right">Step 1 of 2</p>
      <h1 className="font-extrabold text-3xl mt-8">Vendor Details</h1>
      <p className="font-normal text-xs">Provide specific vendor information</p>
      <form className="my-12 md:w-[90%] lg:w-[70%] flex flex-col gap-4">
        <div>
          <label className="block text-base font-semibold font-Be_Vietnam_Pro">
            Vendor Name
          </label>
          <input
            type="text"
            placeholder="Please Enter Name"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label className="block text-base font-semibold font-Be_Vietnam_Pro">
            Email Address
            <span className="font-normal text-xs"> (optional)</span>
          </label>
          <input
            type="text"
            placeholder="Please Enter Email Address"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label className="block text-base font-semibold font-Be_Vietnam_Pro">
            Services
          </label>
          <select
            name="services"
            id="services"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          >
            <option disabled>Select Service</option>
            <option value="port to port">Port to Port</option>
            <option value="land to port">Land to Port</option>
          </select>
        </div>
        <button className="mt-16 bg-[#A5C4D4] px-12 py-2 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-[#90afbd]">
          NEXT
        </button>
      </form>
    </div>
  );
};
