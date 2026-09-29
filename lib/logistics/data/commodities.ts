export type Commodity = { name: string; hs: string };

export const COMMODITIES: Commodity[] = [
  { name: "Live Animals", hs: "01" },
  { name: "Fish & Seafood", hs: "03" },
  { name: "Dairy Products", hs: "04" },
  { name: "Coffee, Tea & Spices", hs: "09" },
  { name: "Cereals / Grains", hs: "10" },
  { name: "Milling Products", hs: "11" },
  { name: "Oil Seeds", hs: "12" },
  { name: "Vegetable Fats & Oils", hs: "15" },
  { name: "Sugar & Confectionery", hs: "17" },
  { name: "Beverages & Spirits", hs: "22" },
  { name: "Tobacco", hs: "24" },
  { name: "Salt, Sulphur, Cement", hs: "25" },
  { name: "Ores, Slag & Ash", hs: "26" },
  { name: "Mineral Fuels & Oils", hs: "27" },
  { name: "Inorganic Chemicals", hs: "28" },
  { name: "Organic Chemicals", hs: "29" },
  { name: "Pharmaceuticals", hs: "30" },
  { name: "Fertilisers", hs: "31" },
  { name: "Plastics", hs: "39" },
  { name: "Rubber", hs: "40" },
  { name: "Hides & Leather", hs: "41" },
  { name: "Wood & Wood Products", hs: "44" },
  { name: "Pulp & Paper", hs: "48" },
  { name: "Textiles & Fabrics", hs: "50" },
  { name: "Footwear", hs: "64" },
  { name: "Ceramics & Glassware", hs: "70" },
  { name: "Iron & Steel", hs: "72" },
  { name: "Aluminium", hs: "76" },
  { name: "Tools & Hardware", hs: "82" },
  { name: "Machinery & Mechanical Equipment", hs: "84" },
  { name: "Electrical Equipment & Electronics", hs: "85" },
  { name: "Vehicles & Automotive Parts", hs: "87" },
  { name: "Aircraft Parts", hs: "88" },
  { name: "Ships & Floating Structures", hs: "89" },
  { name: "Optical & Medical Instruments", hs: "90" },
  { name: "Furniture & Bedding", hs: "94" },
  { name: "Toys & Sporting Goods", hs: "95" },
  { name: "Works of Art", hs: "97" },
  { name: "Construction Materials", hs: "6810" },
  { name: "Personal Effects & Household Goods", hs: "9905" },
  { name: "Dangerous Goods / Hazmat (IMDG)", hs: "DG" },
];

export type ContainerType = {
  code: string;
  label: string;
  tareKg: number;
  maxPayloadKg: number;
};

export const CONTAINER_TYPES: ContainerType[] = [
  {
    code: "20GP",
    label: "20' General Purpose (GP)",
    tareKg: 2200,
    maxPayloadKg: 28200,
  },
  {
    code: "40GP",
    label: "40' General Purpose (GP)",
    tareKg: 3800,
    maxPayloadKg: 26880,
  },
  {
    code: "40HC",
    label: "40' High Cube (HC)",
    tareKg: 4000,
    maxPayloadKg: 26680,
  },
  { code: "20RF", label: "20' Reefer", tareKg: 2800, maxPayloadKg: 27400 },
  { code: "40RF", label: "40' Reefer", tareKg: 4200, maxPayloadKg: 26180 },
  { code: "45HC", label: "45' High Cube", tareKg: 4800, maxPayloadKg: 27700 },
  { code: "20OT", label: "20' Open Top", tareKg: 2350, maxPayloadKg: 28050 },
  { code: "40OT", label: "40' Open Top", tareKg: 3950, maxPayloadKg: 26730 },
  { code: "20FR", label: "20' Flat Rack", tareKg: 2700, maxPayloadKg: 27700 },
  { code: "40FR", label: "40' Flat Rack", tareKg: 5000, maxPayloadKg: 25680 },
  { code: "20TK", label: "20' Tank", tareKg: 3200, maxPayloadKg: 27400 },
  { code: "40TK", label: "40' Tank", tareKg: 5100, maxPayloadKg: 25580 },
];

export const containerByCode = (code: string) =>
  CONTAINER_TYPES.find(c => c.code === code) ?? CONTAINER_TYPES[0];

export const INCOTERMS = [
  "EXW",
  "FCA",
  "FAS",
  "FOB",
  "CFR",
  "CIF",
  "CPT",
  "CIP",
  "DAP",
  "DPU",
  "DDP",
];
