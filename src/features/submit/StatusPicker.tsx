import { PORT_STATUSES, STATUS_STYLES } from "@/features/reports/status";
import { cn } from "@/lib/cn";

import { CardChoiceField } from "./CardChoiceField";
import { ChoiceCard, ChoiceCardGroup } from "./ChoiceCard";

export function StatusPicker() {
  return (
    <CardChoiceField name="status" label="Status">
      {({ labelId, value, onChange, isInvalid }) => (
        <ChoiceCardGroup
          labelledBy={labelId}
          value={value}
          onValueChange={onChange}
          isInvalid={isInvalid}
          className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
        >
          {PORT_STATUSES.map((status) => {
            const style = STATUS_STYLES[status];
            const isSelected = value === status;
            return (
              <ChoiceCard
                key={status}
                value={status}
                title={style.label}
                description={style.hint}
                icon={<style.Icon className={style.textClassName} />}
                className={cn(isSelected && style.className)}
              />
            );
          })}
        </ChoiceCardGroup>
      )}
    </CardChoiceField>
  );
}
