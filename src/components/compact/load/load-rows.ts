import { svg } from 'lit';
import { until } from 'lit/directives/until.js';
import { DataDto, sunsynkPowerFlowCardConfig } from '../../../types';
import { getIconPath, IconPath } from '../../../helpers/icon-path';
import { renderIcon } from '../../../helpers/render-icon';
import { Utils } from '../../../helpers/utils';

// Load numbers from top to bottom: three rows above the house, three below
const ROWS: [load: number, y: number][] = [
	[1, 82],
	[2, 107],
	[5, 132],
	[4, 284],
	[3, 309],
	[6, 334],
];

const ICON_X = 395;
const BOX_X = 420;
const BOX_WIDTH = 51;
const BOX_RIGHT = BOX_X + BOX_WIDTH;

// Vertical line on the right that feeds every row from the house
const BUS_X = 481;
const BUS_RADIUS = 4.5;
const HOUSE_X = 475;
const HOUSE_Y = 219;
const ICON_SIZE = 20;

const renderRowIcon = (
	icon: string,
	load: number,
	colour: string,
	y: number,
) => {
	const draw = (result: IconPath | null) =>
		result
			? svg`<svg x="${ICON_X}" y="${y - ICON_SIZE / 2}" width="${ICON_SIZE}" height="${ICON_SIZE}"
                    viewBox="${result.viewBox}"><path d="${result.path}" fill="${colour}"/></svg>`
			: svg`${renderIcon(
					undefined,
					icon,
					`essload${load}-small-icon`,
					ICON_X,
					y - ICON_SIZE / 2,
				)}`;
	const result = getIconPath(icon);
	return result instanceof Promise ? until(result.then(draw), '') : draw(result);
};

// Every stretch is as wide as the power it carries: a row carries its own
// load, the vertical line the sum of the rows further away from the house
const renderBus = (
	rows: typeof ROWS,
	power: (load: number) => number,
	lineWidth: (power: number) => number,
	colour: string,
) => {
	const line = (d: string, watts: number) =>
		svg`<path d="${d}" stroke-width="${lineWidth(watts)}"/>`;
	let total = 0;

	const branch = (side: typeof ROWS, direction: 1 | -1) => {
		let sum = 0;
		return side.map(([load, y], i) => {
			const own = power(load);
			const next = side[i + 1]?.[1] ?? HOUSE_Y;
			sum += own;
			total += own;
			return i === 0
				? line(
						`M${BOX_RIGHT} ${y}H${BUS_X - BUS_RADIUS}Q${BUS_X} ${y} ${BUS_X} ${y + direction * BUS_RADIUS}V${next}`,
						own,
					)
				: [
						line(`M${BOX_RIGHT} ${y}H${BUS_X}`, own),
						line(`M${BUS_X} ${y}V${next}`, sum),
					];
		});
	};

	// Both sides from the outermost row towards the house
	const above = branch(
		rows.filter(([, y]) => y < HOUSE_Y),
		1,
	);
	const below = branch(rows.filter(([, y]) => y > HOUSE_Y).reverse(), -1);

	return svg`<g id="es-load-bus" fill="none" stroke="${colour}">
        ${above}${below}${line(`M${HOUSE_X} ${HOUSE_Y}H${BUS_X}`, total)}
    </g>`;
};

// Additional loads of the 4-6 load layouts, one per row: icon, then power
export const renderLoadRows = (
	data: DataDto,
	config: sunsynkPowerFlowCardConfig,
) => {
	const visible = ROWS.filter(([load]) => load <= data.additionalLoad);
	const rows = visible.map(([load, y]) => {
		const colour = data[`dynamicColourEssentialLoad${load}`];
		const state = data[`stateEssentialLoad${load}`];
		const icon = data[`iconEssentialLoad${load}`];
		const entity = config.entities[`essential_load${load}`];
		const switchEntity = config.load[`load${load}_switch`];
		return svg`
            <a href="#" @click=${(e: Event) => Utils.handlePopup(e, switchEntity || entity)}>
                <rect x="${ICON_X}" y="${y - 10}" width="${ICON_SIZE}" height="20" fill="transparent" pointer-events="all"/>
                ${icon ? renderRowIcon(icon, load, colour, y) : ''}
            </a>
            <a href="#" @click=${(e: Event) => Utils.handlePopup(e, entity)}>
                <rect x="${BOX_X}" y="${y - 10}" width="${BOX_WIDTH}" height="20" rx="4.5" ry="4.5"
                    fill="none" stroke="${colour}" pointer-events="all"/>
                <text id="ess_load${load}" x="${BOX_X + BOX_WIDTH / 2}" y="${y + 1}" class="st14" fill="${colour}">
                    ${state?.isValid() ? state.toPowerString(config.load.auto_scale, data.decimalPlaces) : '–'}
                </text>
            </a>`;
	});
	const power = (load: number) => {
		const state = data[`stateEssentialLoad${load}`];
		return state?.isValid() ? Math.abs(state.toPower()) || 0 : 0;
	};
	return [
		renderBus(visible, power, data.loadRowLineWidth, data.loadColour),
		rows,
	];
};
