import { PROJECT_TYPE_LABELS } from "@/features/reports/labels";
import { PROJECT_TYPES } from "@/features/reports/schema";

import { CardChoiceField } from "./CardChoiceField";
import { ChoiceCard, ChoiceCardGroup } from "./ChoiceCard";
import { PROJECT_TYPE_DESCRIPTIONS } from "./field-options";

export function ProjectTypePicker() {
  return (
    <CardChoiceField name="projectType" label="Project type">
      {({ labelId, value, onChange, isInvalid }) => (
        <ChoiceCardGroup
          labelledBy={labelId}
          value={value}
          onValueChange={onChange}
          isInvalid={isInvalid}
          className="grid-cols-1 sm:grid-cols-2"
        >
          {PROJECT_TYPES.map((type) => (
            <ChoiceCard
              key={type}
              value={type}
              title={PROJECT_TYPE_LABELS[type]}
              description={PROJECT_TYPE_DESCRIPTIONS[type]}
            />
          ))}
        </ChoiceCardGroup>
      )}
    </CardChoiceField>
  );
}
