import {
  KeyRound,
  Palette,
  RadioTower,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import { useSearchParams } from "react-router";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePreferencesStore } from "@/features/preferences/preferences-context";
import { AppearanceSettings } from "@/features/settings/AppearanceSettings";
import { CurationSettings } from "@/features/settings/CurationSettings";
import { IdentitySettings } from "@/features/settings/IdentitySettings";
import { RelaySettings } from "@/features/settings/RelaySettings";
import { usePageMeta } from "@/features/seo/use-page-meta";

interface SettingsTab {
  value: string;
  label: string;
  Icon: LucideIcon;
  Panel: ComponentType;
}

const SETTINGS_TABS: SettingsTab[] = [
  {
    value: "identity",
    label: "Identity",
    Icon: KeyRound,
    Panel: IdentitySettings,
  },
  { value: "relays", label: "Relays", Icon: RadioTower, Panel: RelaySettings },
  {
    value: "curation",
    label: "Curation",
    Icon: ShieldCheck,
    Panel: CurationSettings,
  },
  {
    value: "appearance",
    label: "Appearance",
    Icon: Palette,
    Panel: AppearanceSettings,
  },
];

function LoadIssue() {
  const issue = usePreferencesStore().loadIssue();
  if (!issue) return null;
  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertDescription>{issue}</AlertDescription>
    </Alert>
  );
}

export function SettingsPage() {
  usePageMeta({
    title: "Settings",
    description:
      "Your key, relays, curation lists, and appearance, saved in this browser.",
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("tab");
  const tab =
    SETTINGS_TABS.find((candidate) => candidate.value === requested)?.value ??
    "identity";
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="text-muted-foreground">
          Saved in this browser only. Changes apply right away.
        </p>
      </header>
      <LoadIssue />
      <Tabs
        value={tab}
        onValueChange={(value) =>
          setSearchParams({ tab: value }, { replace: true })
        }
        orientation="vertical"
        className="grid gap-6 lg:grid-cols-[200px_1fr]"
      >
        <TabsList className="h-fit w-full max-lg:flex-row! max-lg:overflow-x-auto lg:w-[200px]">
          {SETTINGS_TABS.map(({ value, label, Icon }) => (
            <TabsTrigger key={value} value={value}>
              <Icon /> {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {SETTINGS_TABS.map(({ value, Panel }) => (
          <TabsContent key={value} value={value}>
            <Panel />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
