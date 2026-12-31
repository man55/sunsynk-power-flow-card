import { svg } from 'lit';
import { UnitOfPower } from '../const';
import { Utils } from './utils';

const PHASE_POWER_Y = [247, 264, 281];

// Per-phase power rows, placed directly under a total power box
export const renderPhasePower = (
	idPrefix: string,
	x: number,
	index: number,
	power: number | string,
	colour: string,
	autoScale: boolean,
	decimalPlaces: number,
	entityId?: string,
) => {
	const y = PHASE_POWER_Y[index];
	const text = autoScale
		? `${Utils.convertValue(power, decimalPlaces) || 0}`
		: `${power || 0} ${UnitOfPower.WATT}`;
	return svg`
        <a href="#" @click=${(e: Event) => Utils.handlePopup(e, entityId)}>
            <text x="${x}" y="${y + 1}" class="st3 left-align st5">L${index + 1}</text>
            <text id="${idPrefix}-L${index + 1}" x="${x + 64}" y="${y}"
                class="st4 right-align" fill="${colour}">${text}</text>
        </a>`;
};
