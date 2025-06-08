import Image from "next/image";
import { BookMarked } from "lucide-react";

interface PreviewPageProps {
  params: {
    id: string;
  };
}

const PreviewPage = ({ params: { id } }: PreviewPageProps) => {
  console.log(id);
  return (
    <div className="mt-24 pl-20 pr-6 text-[#000000]">
      <div className="bg-[#8BC5E3]/15 grid grid-cols-10 gap-10 rounded-xl">
        <div className="col-span-8 p-6">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-[#A5C4D4] text-[#C0DBFB] w-[20] h-[20] p-4 font-extrabold flex items-center justify-center text-xl">
              LD
            </div>
            <div className="flex items-start flex-col">
              <h1 className="font-extrabold text-sm">Luka David</h1>
              <h6 className="font-semibold text-xs">david@email.com</h6>
            </div>
          </div>
        </div>
        <div className="col-span-2 p-3">
          <Image
            className="w-[200px] h-[150px] object-cover"
            src="/vendor-svg.png"
            width={200}
            height={200}
            alt="svg background"
          />
        </div>
      </div>

      <div className="py-4">
        <div className="flex items-center gap-2 text-xs">
          <BookMarked />
          <h1 className="font-semibold">Payment Terms</h1>
          <div className="bg-[#C0DBFB]/70 smallHr w-[40%] mt-2"></div>
        </div>
        <div className="grid grid-cols-3 w-[60%] mt-6 ml-8 gap-4">
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Payment Timing</h6>
            <h3 className="font-extrabold text-xs">Bank Service</h3>
          </div>
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Number of Days</h6>
            <h3 className="font-extrabold text-xs">30 Days</h3>
          </div>
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Percentage Due</h6>
            <h3 className="font-extrabold text-xs">50%</h3>
          </div>
        </div>
      </div>

      <div className="py-4">
        <div className="flex items-center gap-2 text-xs">
          <BookMarked />
          <h1 className="font-semibold">Services</h1>
          <div className="bg-[#C0DBFB]/70 smallHr w-[40%] mt-2"></div>
        </div>
        <div className="grid grid-cols-3 w-[60%] mt-6 ml-8 gap-4">
          <h3 className="font-medium text-xs">Port to Port Logistics</h3>

          <h3 className="font-medium text-xs">Last Mile</h3>
          <h3></h3>
        </div>
      </div>

      <div className="py-4">
        <div className="flex items-center gap-2 text-xs">
          <h1 className="font-semibold">Banking Details</h1>
          <div className="bg-[#4299FF] smallHr w-[40%] mt-2"></div>
        </div>
        <div className="grid grid-cols-4 w-[80%] mt-6 ml-8 gap-4">
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Country</h6>
            <h3 className="font-extrabold text-xs">Nigeria</h3>
          </div>
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Bank Name</h6>
            <h3 className="font-extrabold text-xs">Diamond Bank Nigeria</h3>
          </div>
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Account Number</h6>
            <h3 className="font-extrabold text-xs">5008473671</h3>
          </div>
          <div className="flex flex-col">
            <h6 className="smallerText font-normal">Account Name</h6>
            <h3 className="font-extrabold text-xs">Luka David</h3>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewPage;
