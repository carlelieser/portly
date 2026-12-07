import {
  PLATFORM_LABELS,
  PROJECT_TYPE_LABELS,
} from "@/features/reports/labels";
import { PLATFORMS, PROJECT_TYPES } from "@/features/reports/schema";
import { PORT_STATUSES, STATUS_STYLES } from "@/features/reports/status";

import type { ChoiceOption } from "./form-fields";

export const PLATFORM_OPTIONS: ChoiceOption[] = PLATFORMS.map((value) => ({
  value,
  label: PLATFORM_LABELS[value],
}));

export const PROJECT_TYPE_OPTIONS: ChoiceOption[] = PROJECT_TYPES.map(
  (value) => ({ value, label: PROJECT_TYPE_LABELS[value] }),
);

export const STATUS_OPTIONS: ChoiceOption[] = PORT_STATUSES.map((value) => ({
  value,
  label: STATUS_STYLES[value].label,
}));
