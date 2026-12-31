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

const ICON_X = 403;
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

// Additional loads of the 4-6 load layouts, one per row: icon, then power
export const renderLoadRows = (
	data: DataDto,
	config: sunsynkPowerFlowCardConfig,
) =>
	ROWS.filter(([load]) => load <= data.additionalLoad).map(([load, y]) => {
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
                <rect x="427" y="${y - 10}" width="51" height="20" rx="4.5" ry="4.5"
                    fill="none" stroke="${colour}" pointer-events="all"/>
                <text id="ess_load${load}" x="452.5" y="${y + 1}" class="st14" fill="${colour}">
                    ${state?.isValid() ? state.toPowerString(config.load.auto_scale, data.decimalPlaces) : '–'}
                </text>
            </a>`;
	});
