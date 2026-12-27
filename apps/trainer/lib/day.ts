const MS_PER_DAY = 86_400_000;

/** The date's local calendar day as a whole number, so two days can be compared by subtracting. */
export const dayNumber = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
