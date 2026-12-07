import { ChevronDown } from "lucide-react";
import { Link } from "react-router";

import { KeyText } from "@/components/KeyText";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { servedCid, type BuildLocation } from "@/features/build/build-location";
import { useMirrors } from "@/features/build/use-mirrors";

function BuildId({ location }: { location: BuildLocation }) {
  if (location.kind === "arweave") {
    return <KeyText label="Arweave tx" value={location.txId} />;
  }
  if (location.kind === "unknown") {
    return <span className="text-muted-foreground">Local build</span>;
  }
  const cid = servedCid(location);
  return (
    <>
      {location.kind === "ipfs" ? null : (
        <span className="text-muted-foreground">
          Served from {location.name}
        </span>
      )}
      {cid ? <KeyText label="CID" value={cid} /> : null}
    </>
  );
}

function GatewayMenu({ location }: { location: BuildLocation }) {
  const mirrors = useMirrors(location);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          Gateways <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {mirrors.map((mirror) => (
          <DropdownMenuItem key={mirror.url} asChild>
            <a href={mirror.url} rel="noopener noreferrer">
              {mirror.label}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteFooter({ location }: { location: BuildLocation }) {
  return (
    <footer className="border-t py-10 text-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 md:flex-row md:items-center md:justify-between md:px-6">
        <p className="font-semibold">Portly</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <BuildId location={location} />
          <GatewayMenu location={location} />
          <Link to="/about#mirror" className="text-link hover:underline">
            Mirror it
          </Link>
        </div>
      </div>
    </footer>
  );
}
