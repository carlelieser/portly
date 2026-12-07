import { useTheme } from "next-themes";
import { toast } from "sonner";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  usePreferences,
  usePreferencesStore,
} from "@/features/preferences/preferences-context";

import { SettingsSection } from "./SettingsSection";

const THEMES = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

function ThemeField() {
  const { theme = "system", setTheme } = useTheme();
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor="theme">Theme</FieldLabel>
        <FieldDescription>System follows your device.</FieldDescription>
      </FieldContent>
      <Select value={theme} onValueChange={setTheme}>
        <SelectTrigger id="theme" className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {THEMES.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function ReduceMotionField() {
  const { reduceMotion } = usePreferences();
  const preferences = usePreferencesStore();
  const toggle = (isOn: boolean) => {
    preferences.update((current) => ({ ...current, reduceMotion: isOn }));
    toast(isOn ? "Motion reduced" : "Motion follows your device");
  };
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor="reduce-motion">Reduce motion</FieldLabel>
        <FieldDescription>
          Turns off animations even if your device allows them.
        </FieldDescription>
      </FieldContent>
      <Switch
        id="reduce-motion"
        checked={reduceMotion}
        onCheckedChange={toggle}
      />
    </Field>
  );
}

export function AppearanceSettings() {
  return (
    <SettingsSection
      title="Appearance"
      description="How Portly looks and moves."
    >
      <ThemeField />
      <ReduceMotionField />
    </SettingsSection>
  );
}
