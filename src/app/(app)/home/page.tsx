import type { Metadata } from "next";
import { ClientGate } from "@/components/shell/client-gate";
import { HomeView } from "@/components/views/home-view";
import { VaultView } from "@/components/views/vault-view";
import { config } from "@/lib/config";

export const metadata: Metadata = { title: config.dataMode === "local" ? "My Vault" : "Home" };

export default function Page() {
  return (
    <ClientGate>
      {config.dataMode === "local" ? <VaultView /> : <HomeView />}
    </ClientGate>
  );
}
