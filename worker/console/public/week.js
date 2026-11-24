const DAY_MS = 86_400_000;
const WEEKDAYS = "日一二三四五六";

function calendarKey(timestamp) {
	return new Date(timestamp).toISOString().slice(0, 10);
}

export function intensity(tokens, max) {
	if (tokens <= 0 || max <= 0) return 0;
	const r = tokens / max;
	if (r >= 0.75) return 4;
	if (r >= 0.5) return 3;
	if (r >= 0.25) return 2;
	return 1;
}

export function buildWeekView({ start, end, daysMap, prevWeekTokens = 0, today }) {
	const raw = [];
	for (let t = start; t <= end; t += DAY_MS) {
		const date = calendarKey(t);
		const d = new Date(t);
		const dow = d.getUTCDay();
		const tokens = daysMap.get(date) ?? 0;
		raw.push({
			date,
			weekday: `周${WEEKDAYS[dow]}`,
			shortDate: `${String(d.getUTCMonth() + 1).padStart(2, "0")}/${String(d.getUTCDate()).padStart(2, "0")}`,
			isToday: date === today,
			isWeekend: dow === 0 || dow === 6,
			tokens,
		});
	}

	const totalTokens = raw.reduce((sum, day) => sum + day.tokens, 0);
	const maxTokens = Math.max(0, ...raw.map((day) => day.tokens));
	const avgTokens = raw.length ? totalTokens / raw.length : 0;
	const avgRatio = maxTokens > 0 ? avgTokens / maxTokens : 0;
	const activeDays = raw.filter((day) => day.tokens > 0).length;

	const days = raw.map((day) => ({
		...day,
		level: intensity(day.tokens, maxTokens),
		ratio: maxTokens > 0 ? day.tokens / maxTokens : 0,
		share: totalTokens > 0 ? day.tokens / totalTokens : 0,
		isPeak: maxTokens > 0 && day.tokens === maxTokens,
	}));
	let peakDay = null;
	for (const day of days) {
		if (day.isPeak) peakDay = day;
	}

	const wowDelta = prevWeekTokens > 0
		? (totalTokens - prevWeekTokens) / prevWeekTokens
		: null;

	return {
		days,
		totalTokens,
		maxTokens,
		avgTokens,
		avgRatio,
		activeDays,
		peakDay,
		prevWeekTokens,
		wowDelta,
	};
}
