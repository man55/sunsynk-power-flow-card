interface BatteryIcon {
	batteryIcon: string;
	batteryCharge: string;
	stopColour: string;
	battery0: string;
}

const SECTIONS = 20;
// Interior of the battery body, in the 24x24 icon viewBox
const LEFT = 3.1;
const RIGHT = 12.9;
const BOTTOM = 20.9;
const TOP = 4.9;
const GAP = 0.24;

const sectionsPath = (count: number): string => {
	const pitch = (BOTTOM - TOP + GAP) / SECTIONS;
	let path = '';
	for (let i = 0; i < count; i++) {
		const y = BOTTOM - i * pitch;
		path += `M${LEFT} ${y.toFixed(3)}H${RIGHT}V${(y - pitch + GAP).toFixed(3)}H${LEFT}z`;
	}
	return path;
};

// From this charge up the sections keep the battery colour; below it they
// turn yellow, then red. Charges in between are blended.
const NORMAL_FROM = 60;
const LOW_COLOURS: [level: number, colour: string][] = [
	[45, '#F2C230'],
	[30, '#F0592A'],
	[15, '#D32F2F'],
];

const mix = (from: string, to: string, share: number): string => {
	const channels = (hex: string) =>
		[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
	const target = channels(to);
	return `#${channels(from)
		.map((c, i) =>
			Math.round(c + (target[i] - c) * share)
				.toString(16)
				.padStart(2, '0'),
		)
		.join('')}`;
};

// One colour for all filled sections, depending on the charge
export const batteryLevelColour = (level: number, normal: string): string => {
	if (!Number.isFinite(level) || level >= NORMAL_FROM) return normal;
	let [upperLevel, upper] = [NORMAL_FROM, normal];
	for (const [lowerLevel, lower] of LOW_COLOURS) {
		if (level >= lowerLevel) {
			// Named colours cannot be blended, use the next step instead
			return /^#[0-9a-f]{6}$/i.test(upper)
				? mix(upper, lower, (upperLevel - level) / (upperLevel - lowerLevel))
				: lower;
		}
		[upperLevel, upper] = [lowerLevel, lower];
	}
	return upper;
};

export class BatteryIconManager {
	private static _cache: Map<number, BatteryIcon> = new Map();

	// Thin rounded body (the inner contour runs backwards to cut it out) and cap
	private static readonly OUTLINE =
		'M3.5 3.8H12.5A1.5 1.5 0 0 1 14 5.3V20.5A1.5 1.5 0 0 1 12.5 22H3.5A1.5 1.5 0 0 1 2 20.5V5.3A1.5 1.5 0 0 1 3.5 3.8z' +
		'M3.5 4.2A1.1 1.1 0 0 0 2.4 5.3V20.5A1.1 1.1 0 0 0 3.5 21.6H12.5A1.1 1.1 0 0 0 13.6 20.5V5.3A1.1 1.1 0 0 0 12.5 4.2z' +
		'M5.6 3.3V2.6A.6 .6 0 0 1 6.2 2H9.8A.6 .6 0 0 1 10.4 2.6V3.3z';

	// All sections, drawn faintly so the empty part stays readable
	static readonly ALL_SECTIONS = sectionsPath(SECTIONS);

	private static stopColour(level: number): string {
		if (level >= 85) return 'green';
		if (level >= 75) return '#9ACD32';
		if (level >= 45) return 'gold';
		if (level >= 10) return 'orange';
		return 'red';
	}

	static convert(state_battery_soc): BatteryIcon {
		const raw = parseInt(state_battery_soc.state);
		const level = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 100) : 0;

		const cached = this._cache.get(level);
		if (cached) return cached;

		// Each section is 5%; never show an empty battery while charge remains
		const filled =
			level > 0 ? Math.max(1, Math.round((level / 100) * SECTIONS)) : 0;
		const batteryCharge = sectionsPath(filled);
		const result: BatteryIcon = {
			batteryIcon: this.OUTLINE + batteryCharge,
			batteryCharge,
			stopColour: this.stopColour(level),
			battery0: this.OUTLINE,
		};
		this._cache.set(level, result);
		return result;
	}
}
