import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PLATFORM_LABELS } from "@/features/reports/labels";
import { PlatformIcon } from "@/features/reports/PlatformIcon";
import type { Platform } from "@/features/reports/schema";
import { cn } from "@/lib/cn";

import { CardChoiceField } from "./CardChoiceField";
import { CHOICE_CARD_CLASSES, ChoiceCard, ChoiceCardGroup } from "./ChoiceCard";
import { MORE_PLATFORMS, POPULAR_PLATFORMS } from "./field-options";

function moreLabel(platform: Platform): string {
  return platform === "other" ? "Something else" : PLATFORM_LABELS[platform];
}

interface MorePlatformsProps {
  value: string;
  onChange: (value: string) => void;
}

function MorePlatforms({ value, onChange }: MorePlatformsProps) {
  const selected = MORE_PLATFORMS.find((platform) => platform === value);
  return (
    <Select value={selected ?? ""} onValueChange={onChange}>
      <SelectTrigger
        aria-label="More platforms"
        className={cn(
          CHOICE_CARD_CLASSES,
          "h-auto! w-full gap-2.5 p-3 font-medium shadow-none",
          selected && "border-foreground/50 bg-accent",
        )}
      >
        <SelectValue placeholder="More…" />
      </SelectTrigger>
      <SelectContent>
        {MORE_PLATFORMS.map((platform) => (
          <SelectItem key={platform} value={platform}>
            <PlatformIcon platform={platform} />
            {moreLabel(platform)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function PlatformPicker() {
  return (
    <CardChoiceField name="platform" label="Platform">
      {({ labelId, value, onChange, isInvalid }) => (
        <ChoiceCardGroup
          labelledBy={labelId}
          value={value}
          onValueChange={onChange}
          isInvalid={isInvalid}
          className="grid-cols-2 sm:grid-cols-4"
        >
          {POPULAR_PLATFORMS.map((platform) => (
            <ChoiceCard
              key={platform}
              value={platform}
              title={PLATFORM_LABELS[platform]}
              icon={<PlatformIcon platform={platform} />}
              className="items-center"
            />
          ))}
          <MorePlatforms value={value} onChange={onChange} />
        </ChoiceCardGroup>
      )}
    </CardChoiceField>
  );
}
