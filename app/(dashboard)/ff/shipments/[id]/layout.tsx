import { UIProvider } from "../context/UIContext";
import { ShipmentProvider } from "../context/ShipmentContext";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ShipmentProvider>
      <UIProvider>{children}</UIProvider>
    </ShipmentProvider>
  );
}
