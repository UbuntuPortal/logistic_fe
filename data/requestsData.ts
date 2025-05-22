export interface RequestItem {
  id: string;
  dateSent: string;
  originPort: string;
  destinationPort: string;
  requester: string;
  commodity: string;
  shipmentType: "Import" | "Export";
  shipmentMode: "Sea Freight FCL" | "Land Freight";
  statusOptions?: {
    decline?: boolean;
    view?: boolean;
    accept?: boolean;
  };
}

export const requestsData: RequestItem[] = [
  {
    id: "1",
    dateSent: "May 19, 2024",
    originPort: "Abuja 19, Nigeria",
    destinationPort: "Accra, Ghana",
    requester: "Anas Moudnib",
    commodity: "ATM",
    shipmentType: "Import",
    shipmentMode: "Sea Freight FCL",
    statusOptions: {
      decline: true,
      view: true,
      accept: true,
    },
  },
  {
    id: "2",
    dateSent: "May 19, 2024",
    originPort: "Abuja 19, Nigeria",
    destinationPort: "Accra, Ghana",
    requester: "Anas Moudnib",
    commodity: "ATM",
    shipmentType: "Export",
    shipmentMode: "Land Freight",
  },
  {
    id: "3",
    dateSent: "May 19, 2024",
    originPort: "Abuja 19, Nigeria",
    destinationPort: "Accra, Ghana",
    requester: "Anas Moudnib",
    commodity: "ATM",
    shipmentType: "Import",
    shipmentMode: "Sea Freight FCL",
    statusOptions: {
      decline: true,
      view: true,
      accept: true,
    },
  },
  {
    id: "4",
    dateSent: "May 19, 2024",
    originPort: "Abuja 19, Nigeria",
    destinationPort: "Accra, Ghana",
    requester: "Anas Moudnib",
    commodity: "ATM",
    shipmentType: "Export",
    shipmentMode: "Land Freight",
  },
  {
    id: "5",
    dateSent: "May 19, 2024",
    originPort: "Abuja 19, Nigeria",
    destinationPort: "Accra, Ghana",
    requester: "Anas Moudnib",
    commodity: "ATM",
    shipmentType: "Import",
    shipmentMode: "Sea Freight FCL",
    statusOptions: {
      decline: true,
      view: true,
      accept: true,
    },
  },
  {
    id: "6",
    dateSent: "May 19, 2024",
    originPort: "Abuja 19, Nigeria",
    destinationPort: "Accra, Ghana",
    requester: "Anas Moudnib",
    commodity: "ATM",
    shipmentType: "Export",
    shipmentMode: "Land Freight",
  },
];
