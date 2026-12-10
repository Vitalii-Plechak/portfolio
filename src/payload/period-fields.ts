import type { Field } from "payload";

import { validateEndMonthNotBeforeStart } from "./validators";

const MONTH_PICKER = { date: { pickerAppearance: "monthOnly", displayFormat: "MMM yyyy" } } as const;

export function createPeriodFields({ isStartRequired }: { isStartRequired: boolean }): Field[] {
  return [
    { name: "startDate", type: "date", required: isStartRequired, admin: MONTH_PICKER },
    {
      name: "endDate",
      type: "date",
      validate: validateEndMonthNotBeforeStart,
      admin: { ...MONTH_PICKER, description: "Leave empty for a current position or a running project." },
    },
  ];
}
