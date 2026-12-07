import { Identicon } from "@/components/Identicon";

const MAX_SHOWN = 5;

export function AuthorStack({ pubkeys }: { pubkeys: string[] }) {
  const hidden = pubkeys.length - MAX_SHOWN;
  return (
    <span className="flex -space-x-2">
      {pubkeys.slice(0, MAX_SHOWN).map((pubkey) => (
        <Identicon
          key={pubkey}
          pubkey={pubkey}
          className="size-7 rounded-full border-2 border-background bg-muted"
        />
      ))}
      {hidden > 0 ? (
        <span className="flex size-7 items-center justify-center rounded-full border-2 border-background bg-muted text-[10px] font-medium">
          +{hidden}
        </span>
      ) : null}
    </span>
  );
}
