import { describe, expect, it } from "vitest";
import { buildWeekView, intensity } from "../public/week.js";

const utc = (date: string) => {
	const [y, m, d] = date.split("-").map(Number);
	return Date.UTC(y, m - 1, d);
};

describe("weekly view model", () => {
	it("builds 7 rolling days with ratios, shares, intensity levels, peak, and WoW delta", () => {
		const daysMap = new Map([
			["2026-11-18", 100],
			["2026-11-20", 400],
			["2026-11-22", 200],
			["2026-11-24", 300],
		]);
		const week = buildWeekView({
			start: utc("2026-11-18"),
			end: utc("2026-11-24"),
			daysMap,
			prevWeekTokens: 800,
			today: "2026-11-24",
		});

		expect(week.days).toHaveLength(7);
		expect(week.totalTokens).toBe(1000);
		expect(week.maxTokens).toBe(400);
		expect(week.activeDays).toBe(4);
		expect(week.avgTokens).toBeCloseTo(1000 / 7);
		expect(week.avgRatio).toBeCloseTo((1000 / 7) / 400);
		expect(week.wowDelta).toBeCloseTo(0.25);
		expect(week.peakDay?.date).toBe("2026-11-20");

		expect(week.days[0]).toMatchObject({
			date: "2026-11-18",
			weekday: "周三",
			shortDate: "11/18",
			isToday: false,
			isWeekend: false,
			tokens: 100,
			level: 2,
			ratio: 0.25,
			share: 0.1,
			isPeak: false,
		});
		expect(week.days[1]).toMatchObject({
			date: "2026-11-19",
			tokens: 0,
			level: 0,
			ratio: 0,
			share: 0,
			isPeak: false,
		});
		expect(week.days[2]).toMatchObject({
			date: "2026-11-20",
			tokens: 400,
			level: 4,
			ratio: 1,
			share: 0.4,
			isPeak: true,
		});
		expect(week.days[3].isWeekend).toBe(true); // Saturday 2026-11-21
		expect(week.days[4].isWeekend).toBe(true); // Sunday 2026-11-22
		expect(week.days[6]).toMatchObject({
			date: "2026-11-24",
			weekday: "周二",
			shortDate: "11/24",
			isToday: true,
			level: 4,
		});
	});

	it("handles empty weeks and missing previous-week baseline cleanly", () => {
		const week = buildWeekView({
			start: utc("2026-11-18"),
			end: utc("2026-11-24"),
			daysMap: new Map(),
			prevWeekTokens: 0,
			today: "2026-11-24",
		});

		expect(week.days).toHaveLength(7);
		expect(week.totalTokens).toBe(0);
		expect(week.maxTokens).toBe(0);
		expect(week.activeDays).toBe(0);
		expect(week.avgRatio).toBe(0);
		expect(week.peakDay).toBeNull();
		expect(week.wowDelta).toBeNull();
		expect(week.days.every((d) => d.level === 0 && !d.isPeak && d.share === 0)).toBe(true);
	});

	it("maps intensity thresholds consistently", () => {
		expect(intensity(0, 100)).toBe(0);
		expect(intensity(10, 100)).toBe(1);
		expect(intensity(25, 100)).toBe(2);
		expect(intensity(50, 100)).toBe(3);
		expect(intensity(75, 100)).toBe(4);
	});
});
