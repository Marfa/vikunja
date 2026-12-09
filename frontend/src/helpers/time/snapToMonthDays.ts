/**
 * Keep date when its day-of-month is in days; otherwise advance to the next listed day.
 * Days that do not exist in a month are skipped (e.g. 31 in February).
 */
export function snapToMonthDays(
	date: Date | null | undefined,
	days: number[],
): Date | null {
	if (!date || !(date instanceof Date) || Number.isNaN(date.getTime())) {
		return date ?? null
	}

	const normalized = [...new Set(
		days.map(Number).filter(d => Number.isInteger(d) && d >= 1 && d <= 31),
	)].sort((a, b) => a - b)

	if (normalized.length === 0) {
		return date
	}

	const day = date.getDate()
	if (normalized.includes(day)) {
		return date
	}

	return nextMonthDayOccurrence(date, normalized)
}

function daysInMonth(year: number, monthIndex: number): number {
	return new Date(year, monthIndex + 1, 0).getDate()
}

function nextMonthDayOccurrence(date: Date, days: number[]): Date {
	const year = date.getFullYear()
	const month = date.getMonth()
	const day = date.getDate()
	const hour = date.getHours()
	const minute = date.getMinutes()
	const sec = date.getSeconds()
	const ms = date.getMilliseconds()

	for (const d of days) {
		if (d > day && d <= daysInMonth(year, month)) {
			return new Date(year, month, d, hour, minute, sec, ms)
		}
	}

	for (let i = 1; i <= 48; i++) {
		const candidateMonth = month + i
		const candidateYear = year + Math.floor(candidateMonth / 12)
		const candidateMonthIndex = ((candidateMonth % 12) + 12) % 12
		const last = daysInMonth(candidateYear, candidateMonthIndex)
		for (const d of days) {
			if (d <= last) {
				return new Date(candidateYear, candidateMonthIndex, d, hour, minute, sec, ms)
			}
		}
	}

	return date
}
