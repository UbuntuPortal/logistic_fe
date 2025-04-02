import {
  AddVendorHeader,
  AddVendorSideNav,
  AddVendorForm,
} from "./AddVendorComponents";

const page = () => {
  return (
    <>
      <AddVendorHeader />
      <div className="grid grid-cols-10">
        <div
          className="relative col-span-10 lg:col-span-3 h-[30vh] lg:h-[90vh] bg-cover bg-center"
          style={{
            backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
          }}
        >
          <AddVendorSideNav />
        </div>
        <div className="col-span-10 lg:col-span-7 h-[90vh] bg-white text-[#000] overflow-hidden">
          <AddVendorForm />
        </div>
      </div>
    </>
  );
};

export default page;
