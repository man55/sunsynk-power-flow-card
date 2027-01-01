import { svg } from 'lit';
import { DataDto } from '../types';
import { UnitOfElectricPotential, UnitOfPower } from '../const';
import { Utils } from './utils';

export const isSet = (id?: string) => !!id && id !== 'none';

// With per-phase grid voltages or currents set, the grid and the load side
// mirror each other: icon, total power and one row per phase
export const hasGridPhases = (data: DataDto) =>
	data.gridPhases.some((p) => isSet(p.voltageId) || isSet(p.currentId));

export interface PhaseCell {
	id: string;
	x: number;
	text: string;
	entityId?: string;
}

export const volts = (value: number | string) => {
	const number = parseFloat(String(value));
	return `${Number.isFinite(number) ? Utils.formatNumberLocale(number, 0) : '–'} ${UnitOfElectricPotential.VOLT}`;
};

export const watts = (
	power: number | string,
	autoScale: boolean,
	decimalPlaces: number,
) =>
	autoScale
		? `${Utils.convertValue(power, decimalPlaces) || 0}`
		: `${power || 0} ${UnitOfPower.WATT}`;

const ROW_Y = [248, 265, 282];

export const renderPhaseRows = (
	nameX: number,
	rows: PhaseCell[][],
	colour: string,
) =>
	rows.map(
		(cells, i) => svg`
        <text x="${nameX}" y="${ROW_Y[i] + 1}" class="st3 left-align st5">L${i + 1}</text>
        ${cells.map((cell) =>
					isSet(cell.entityId)
						? svg`
                <a href="#" @click=${(e: Event) => Utils.handlePopup(e, cell.entityId)}>
                    <text id="${cell.id}-L${i + 1}" x="${cell.x}" y="${ROW_Y[i]}"
                        class="st4 right-align" fill="${colour}">${cell.text}</text>
                </a>`
						: '',
				)}`,
	);
