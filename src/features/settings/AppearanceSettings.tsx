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
import { parseThemeChoice } from "@/features/theme/theme";
import { useTheme } from "@/features/theme/theme-context";

import { SettingsSection } from "./SettingsSection";

const THEMES = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

function ThemeField() {
  const { theme, setTheme } = useTheme();
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor="theme">Theme</FieldLabel>
        <FieldDescription>System follows your device.</FieldDescription>
      </FieldContent>
      <Select
        value={theme}
        onValueChange={(value) => setTheme(parseThemeChoice(value))}
      >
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

function SmoothCursorField() {
  const { smoothCursor } = usePreferences();
  const preferences = usePreferencesStore();
  const toggle = (isOn: boolean) => {
    preferences.update((current) => ({ ...current, smoothCursor: isOn }));
    toast(isOn ? "Smooth cursor on" : "Smooth cursor off");
  };
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor="smooth-cursor">Smooth cursor</FieldLabel>
        <FieldDescription>
          Swaps your pointer for one that glides after the mouse. Stays off when
          motion is reduced.
        </FieldDescription>
      </FieldContent>
      <Switch
        id="smooth-cursor"
        checked={smoothCursor}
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
      <SmoothCursorField />
    </SettingsSection>
  );
}
