import { svg } from 'lit';
import { DataDto, sunsynkPowerFlowCardConfig } from '../types';
import { UnitOfElectricPotential, UnitOfPower } from '../const';
import { Utils } from './utils';

export const isSet = (id?: string) => !!id && id !== 'none';

// With per-phase grid voltages or currents set, the grid and the load side
// are drawn the same way: total power and one row per phase
export const hasStabilizers = (data: DataDto) =>
	data.gridPhases.some((p) => isSet(p.voltageId) || isSet(p.currentId));

export const isFramed = (config: sunsynkPowerFlowCardConfig) =>
	(config.grid as any).stab_variant === 'd';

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

export const renderPhaseRows = (
	nameX: number,
	rows: PhaseCell[][],
	colour: string,
	framed: boolean,
) => {
	const ys = framed ? [214, 233, 252] : [248, 265, 282];
	return rows.map(
		(cells, i) => svg`
        <text x="${nameX}" y="${ys[i] + 1}" class="st3 left-align st5">L${i + 1}</text>
        ${cells.map((cell) =>
					isSet(cell.entityId)
						? svg`
                <a href="#" @click=${(e: Event) => Utils.handlePopup(e, cell.entityId)}>
                    <text id="${cell.id}-L${i + 1}" x="${cell.x}" y="${ys[i]}"
                        class="st4 right-align" fill="${colour}">${cell.text}</text>
                </a>`
						: '',
				)}`,
	);
};

// Frame around the total and the phase rows, centred on the inverter
export const renderPhaseFrame = (x: number, width: number, colour: string) =>
	svg`
        <rect x="${x}" y="165" width="${width}" height="98" rx="4.5" ry="4.5" fill="none" stroke="${colour}"/>
        ${[204.5, 223.5, 242.5].map(
					(y) => svg`
            <path d="M ${x + 7} ${y} H ${x + width - 7}" stroke="${colour}" stroke-opacity="0.35" fill="none"/>`,
				)}`;
