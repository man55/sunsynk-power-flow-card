// Resolves an icon name (e.g. "mdi:stove") to its SVG path through Home
// Assistant's own ha-icon element. Drawing the path directly avoids
// foreignObject, whose content iOS WebKit does not scale with the card.

export interface IconPath {
	path: string;
	viewBox: string;
}

interface HaSvgIcon extends Element {
	path?: string;
	secondaryPath?: string;
	viewBox?: string;
}

const ATTEMPTS = 50;
const INTERVAL_MS = 100;

// null means the icon could not be resolved
const resolved = new Map<string, IconPath | null>();
const pending = new Map<string, Promise<IconPath | null>>();

const load = async (icon: string): Promise<IconPath | null> => {
	const probe = document.createElement('ha-icon') as HTMLElement & {
		icon?: string;
	};
	probe.icon = icon;
	probe.setAttribute('icon', icon);
	probe.style.display = 'none';
	document.body.appendChild(probe);
	try {
		for (let i = 0; i < ATTEMPTS; i++) {
			const inner = probe.shadowRoot?.querySelector(
				'ha-svg-icon',
			) as HaSvgIcon | null;
			if (inner?.path) {
				return inner.secondaryPath
					? null
					: { path: inner.path, viewBox: inner.viewBox || '0 0 24 24' };
			}
			await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS));
		}
		return null;
	} finally {
		probe.remove();
	}
};

export const getIconPath = (
	icon: string,
): IconPath | null | Promise<IconPath | null> => {
	const known = resolved.get(icon);
	if (known !== undefined) return known;
	let promise = pending.get(icon);
	if (!promise) {
		promise = load(icon).then((result) => {
			resolved.set(icon, result);
			pending.delete(icon);
			return result;
		});
		pending.set(icon, promise);
	}
	return promise;
};
