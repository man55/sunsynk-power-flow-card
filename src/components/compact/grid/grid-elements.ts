// grid-elements.ts
import { svg, html } from 'lit';
import { localize } from '../../../localize/localize';
import { Utils } from '../../../helpers/utils';
import { DataDto, sunsynkPowerFlowCardConfig } from '../../../types';
import { icons } from '../../../helpers/icons';
import {
	UnitOfElectricalCurrent,
	UnitOfElectricPotential,
	UnitOfPower,
	validGridConnected,
	validGridDisconnected,
} from '../../../const';
import { createTextWithPopup, renderText } from '../../../helpers/text-utils';
import { renderPhasePower } from '../../../helpers/render-phase-power';
import { renderPath } from '../../../helpers/render-path';
import { renderCircle } from '../../../helpers/render-circle';

const isB = (c) => (c.grid as any).stab_variant === 'b';
const gridIconY = (c) => (isB(c) ? 66 : 77);

const renderGridIcons = (data: DataDto, config: sunsynkPowerFlowCardConfig) => {
	const isGridConnected = validGridConnected.includes(
		data.gridStatus.toLowerCase(),
	);
	const isGridDisconnected = validGridDisconnected.includes(
		data.gridStatus.toLowerCase(),
	);
	const showGrid = config.show_grid;
	const totalGridPower = data.totalGridPower;
	const gridColour = data.gridColour;

	return svg`
        <svg id="transmission_on" x="-0.5" y="${hasStabilizers(data) ? gridIconY(config) : 187.5}" width="64.5" height="64.5" viewBox="0 0 24 24">
            <path class="${isGridDisconnected ? 'st12' : ''}"
                fill="${gridColour}"
                display="${!showGrid || totalGridPower < 0 || config.grid.import_icon ? 'none' : 'inline'}"
                d="${icons.gridOn}"/>
        </svg>
        <svg id="transmission_off" x="-0.5" y="${hasStabilizers(data) ? gridIconY(config) : 187.5}" width="64.5" height="64.5" viewBox="0 0 24 24">
            <path class="${isGridConnected ? 'st12' : ''}"
                fill="${data.gridOffColour}" display="${!showGrid || config.grid.disconnected_icon ? 'none' : 'inline'}"
                d="${icons.gridOff}"/>
        </svg>
        <svg id="grid_export" x="-0.5" y="${hasStabilizers(data) ? gridIconY(config) : 187.5}" width="64.5" height="64.5" viewBox="0 0 24 24">
            <path class="${isGridDisconnected ? 'st12' : ''}"
                fill="${gridColour}"
                display="${!showGrid || totalGridPower >= 0 || config.grid.export_icon ? 'none' : 'inline'}"
                d="${icons.gridExportCompact}"/>
        </svg>
    `;
};

const renderGridTotalPower = (
	data: DataDto,
	config: sunsynkPowerFlowCardConfig,
) => {
	const totalGridPower = data.totalGridPower;
	const auto_scale = config.grid.auto_scale;
	const show_absolute = config.grid.show_absolute;
	const decimalPlaces = data.decimalPlaces;
	const largeFont = data.largeFont;
	const gridColour = data.gridColour;

	let powerValue: string | number;

	if (auto_scale) {
		const convertedValue = Utils.convertValue(totalGridPower, decimalPlaces);
		powerValue = show_absolute
			? Utils.convertValue(Math.abs(totalGridPower), decimalPlaces) || '0'
			: convertedValue || '0';
	} else {
		powerValue = show_absolute ? Math.abs(totalGridPower) : totalGridPower || 0;
	}

	return svg`
        <text id="grid_total_power" x="${hasStabilizers(data) ? (isB(config) ? 84 : 108) : 135}" y="${hasStabilizers(data) ? (isB(config) ? 160 : 184) : 219.2}"
            display="${!config.show_grid || config.entities.grid_ct_power_172 === 'none' ? 'none' : 'inline'}"
            class="${largeFont !== true ? 'st14' : 'st4'} st8" fill="${gridColour}">
            ${powerValue} ${!auto_scale ? UnitOfPower.WATT : ''}
        </text>
    `;
};

const isSet = (id?: string) => !!id && id !== 'none';

// With per-phase voltages or currents set, the grid icon moves up and the
// stabilizer block (total, voltage, current and power) takes its place
const hasStabilizers = (data: DataDto) =>
	data.gridPhases.some((p) => isSet(p.voltageId) || isSet(p.currentId));

const renderStabilizers = (data: DataDto, config: sunsynkPowerFlowCardConfig) => {
	const colour = data.gridColour;
	const { auto_scale } = config.grid;
	const format = (state: string) => {
		const value = parseFloat(state);
		return Number.isFinite(value) ? Utils.formatNumberLocale(value, 0) : '–';
	};
	const value = (id: string, x: number, y: number, text: string, entityId) =>
		isSet(entityId)
			? svg`
                <a href="#" @click=${(e) => Utils.handlePopup(e, entityId)}>
                    <text id="${id}" x="${x}" y="${y}" class="st4 right-align"
                        fill="${colour}">${text}</text>
                </a>`
			: '';
	const powers = [
		[data.gridPower, config.entities.grid_ct_power_172],
		[data.gridPowerL2, config.entities.grid_ct_power_L2],
		[data.gridPowerL3, config.entities.grid_ct_power_L3],
	];

	const b = isB(config);
	const frame = b
		? svg`<rect x="5" y="180" width="168" height="67" rx="4.5" ry="4.5" fill="none" stroke="${colour}"/>
        <path d="M 13 202.3 H 165 M 13 224.6 H 165" stroke="${colour}" stroke-opacity="0.35" fill="none"/>
        <path d="M 31.75 173 V 180" stroke="${colour}" stroke-width="${data.gridLineWidth}" fill="none"/>`
		: svg`<rect x="5" y="165" width="168" height="98" rx="4.5" ry="4.5" fill="none" stroke="${colour}"/>
        <path d="M 13 204.5 H 165 M 13 223.5 H 165 M 13 242.5 H 165" stroke="${colour}" stroke-opacity="0.35" fill="none"/>`;
	return svg`
        ${frame}
        <g id="stabilizer_icon" transform="translate(0 ${b ? -59 : -35})" fill="none" stroke="${colour}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <rect x="20.5" y="204.5" width="22.5" height="24" rx="2.5"/>
            <path d="M 24.5 231 H 27.5 M 36 231 H 39"/>
            <path d="M 24.5 216.5 C 26.5 209.5 29.5 209.5 31.75 216.5 S 37 223.5 39 216.5"/>
        </g>
        ${data.gridPhases.map((phase, i) => {
					const y = (b ? [191.7, 213.9, 236.3] : [214, 233, 252])[i];
					const [power, powerId] = powers[i];
					return svg`
                <text x="13" y="${y + 1}" class="st3 left-align st5">${phase.name}</text>
                ${value(`grid-voltage-${phase.name}`, 65, y, `${format(phase.voltage.state)} ${UnitOfElectricPotential.VOLT}`, phase.voltageId)}
                ${value(`grid-current-${phase.name}`, 105, y, `${format(phase.current.state)} ${UnitOfElectricalCurrent.AMPERE}`, phase.currentId)}
                ${value(`grid-power-${phase.name}`, 165, y, auto_scale ? `${Utils.convertValue(power, data.decimalPlaces) || 0}` : `${power || 0} ${UnitOfPower.WATT}`, powerId)}`;
				})}`;
};

export const renderGridElements = (
	data: DataDto,
	config: sunsynkPowerFlowCardConfig,
) => {
	const { decimalPlaces, gridColour, totalGridPower } = data;

	const { auto_scale, invert_flow } = config.grid;

	const { three_phase } = config.inverter;
	const stabilizers = hasStabilizers(data);

	const gridFlowKeyPoints = invert_flow
		? Utils.invertKeyPoints(totalGridPower < 0 ? '1;0' : '0;1')
		: totalGridPower < 0
			? '1;0'
			: '0;1';

	const grid1FlowKeyPoints = invert_flow
		? Utils.invertKeyPoints(totalGridPower < 0 ? '0;1' : '1;0')
		: totalGridPower < 0
			? '0;1'
			: '1;0';

	return html`
		<!-- Grid Elements -->
		<svg
			id="Grid"
			style="overflow: visible; display: ${!config.show_grid
				? 'none'
				: 'inline'};"
		>
			<rect
				x="103"
				y="203.5"
				width="70"
				height="30"
				rx="4.5"
				ry="4.5"
				fill="none"
				stroke="${gridColour}"
				pointer-events="all"
				display="${!config.show_grid || stabilizers ? 'none' : 'inline'}"
			/>
			${stabilizers ? renderStabilizers(data, config) : ''}
			${renderText(
				'daily_grid_buy',
				5,
				stabilizers ? gridIconY(config) - 5 : 282.1,
				!config.show_grid,
				'st3 left-align',
				data.gridShowDailyBuy !== true ? 'transparent' : gridColour,
				config.grid.label_daily_grid_buy || localize('common.daily_grid_buy'),
				true,
			)}
			${renderText(
				'daily_grid_sell',
				5,
				179,
				!config.show_grid,
				'st3 left-align',
				data.gridShowDailySell !== true ? 'transparent' : gridColour,
				config.grid.label_daily_grid_sell || localize('common.daily_grid_sell'),
				true,
			)}
			${renderText(
				'grid_name',
				5,
				config.grid.show_daily_buy ? '294' : '267',
				!config.show_grid,
				'st3 st8 left-align',
				gridColour,
				config.grid.grid_name || localize('common.grid_name'),
				true,
			)}
			<svg id="grid-flow">
				${renderPath(
					'grid-line',
					config.wide ? 'M 173 218 L 287 218' : 'M 173 218 L 214 218',
					config.show_grid,
					gridColour,
					data.gridLineWidth,
				)}
				${renderCircle(
					'grid-dot',
					Math.min(
						2 + data.gridLineWidth + Math.max(data.minLineWidth - 2, 0),
						8,
					),
					totalGridPower === 0 ? 'transparent' : gridColour,
					data.durationCur['grid'],
					gridFlowKeyPoints,
					'#grid-line',
				)}
			</svg>
			<svg id="grid1-flow">
				${renderPath(
					'grid-line1',
					stabilizers ? (isB(config) ? 'M 31.75 145 L 31.75 128' : 'M 31.75 165 L 31.75 139') : 'M 103 218 L 64.5 218',
					config.show_grid,
					gridColour,
					data.gridLineWidth,
				)}
				${renderCircle(
					'grid-dot1',
					Math.min(
						2 + data.gridLineWidth + Math.max(data.minLineWidth - 2, 0),
						8,
					),
					totalGridPower === 0 ? 'transparent' : gridColour,
					data.durationCur['grid'],
					grid1FlowKeyPoints,
					'#grid-line1',
				)}
			</svg>
			${config.grid?.navigate
				? svg`
                    <a href="#" @click=${(e) => Utils.handleNavigation(e, config.grid.navigate)}>
                        ${renderGridIcons(data, config)}
                    </a>`
				: svg`
                    <a href="#" @click=${(e) => Utils.handlePopup(e, config.entities.grid_connected_status_194)}>
                        ${renderGridIcons(data, config)}
                    </a>`}
			${config.grid?.navigate
				? svg`
                        <a href="#" @click=${(e) => Utils.handleNavigation(e, config.grid.navigate)}>
                            <g display="${config.show_grid && (config.grid.import_icon || config.grid.disconnected_icon || config.grid.export_icon) ? 'inline' : 'none'}">
                                <foreignObject x="-0.5" y="${hasStabilizers(data) ? gridIconY(config) : 187.5}" width="70" height="70">
                                    <div xmlns="http://www.w3.org/1999/xhtml" style="position: fixed; width: 70px; height: 70px;">
                                        <ha-icon icon="${data.customGridIcon}" class="grid-icon"></ha-icon>
                                    </div>
                                </foreignObject>
                            </g>
                        </a>`
				: svg`
                        <a href="#" @click=${(e) => Utils.handlePopup(e, config.entities.grid_connected_status_194)}>
                            <g display="${config.show_grid && (config.grid.import_icon || config.grid.disconnected_icon || config.grid.export_icon) ? 'inline' : 'none'}">
                                <foreignObject x="-0.5" y="${hasStabilizers(data) ? gridIconY(config) : 187.5}" width="70" height="70">
                                    <div xmlns="http://www.w3.org/1999/xhtml" style="position: fixed; width: 70px; height: 70px;">
                                        <ha-icon icon="${data.customGridIcon}" class="grid-icon"></ha-icon>
                                    </div>
                                </foreignObject>
                            </g>
                        </a>`}
			${createTextWithPopup(
				'daily_grid_buy_value',
				5,
				stabilizers ? gridIconY(config) - 19 : 267.9,
				!config.show_grid ||
					data.gridShowDailyBuy !== true ||
					!data.stateDayGridImport.isValid(),
				'st10 left-align',
				gridColour,
				data.stateDayGridImport?.toPowerString(true, data.decimalPlacesEnergy),
				(e) => Utils.handlePopup(e, config.entities.day_grid_import_76),
				true,
			)}
			${createTextWithPopup(
				'daily_grid_sell_value',
				5,
				165,
				!config.show_grid ||
					data.gridShowDailySell !== true ||
					!data.stateDayGridExport.isValid(),
				'st10 left-align',
				gridColour,
				data.stateDayGridExport?.toPowerString(true, data.decimalPlacesEnergy),
				(e) => Utils.handlePopup(e, config.entities.day_grid_export_77),
				true,
			)}
			${createTextWithPopup(
				'max_sell_power',
				5,
				150,
				!config.show_grid ||
					!data.stateMaxSellPower.isValid ||
					!config.entities?.max_sell_power,
				'st3 left-align',
				['off', '0'].includes(data.stateSolarSell.state) ? 'grey' : gridColour,
				`${localize('common.limit')}: ${data.stateMaxSellPower.toPowerString(auto_scale, decimalPlaces)}`,
				(e) => Utils.handlePopup(e, config.entities.max_sell_power),
				true,
			)}
			${three_phase
				? config.entities?.grid_ct_power_total
					? svg`
                            <a href="#" @click=${(e) => Utils.handlePopup(e, config.entities.grid_ct_power_total)}>
                            ${renderGridTotalPower(data, config)}
                        </a>`
					: svg`
                            ${renderGridTotalPower(data, config)}`
				: svg`
                    <a href="#" @click=${(e) => Utils.handlePopup(e, config.entities.grid_ct_power_172)}>
                        ${renderGridTotalPower(data, config)}
                    </a>`}
			${totalGridPower >= 0
				? svg`
                    ${createTextWithPopup(
											'energy_cost',
											105,
											195,
											!!(
												config.entities?.energy_cost_buy &&
												data.stateEnergyCostBuy.isValid()
											),
											`${!config.show_grid ? 'st12' : 'st3 left-align'}`,
											gridColour,
											`${Utils.formatNumberLocale(data.energyCost, 2)} ${data.stateEnergyCostBuy.getUOM()}`,
											(e) =>
												Utils.handlePopup(e, config.entities.energy_cost_buy),
										)}}`
				: svg`
                    ${createTextWithPopup(
											'energy_cost',
											105,
											195,
											!!(
												config.entities?.energy_cost_sell &&
												data.stateEnergyCostSell.isValid()
											),
											`${!config.show_grid ? 'st12' : 'st3 left-align'}`,
											gridColour,
											`${Utils.formatNumberLocale(data.energyCost, 2)} ${data.stateEnergyCostSell.getUOM()}`,
											(e) =>
												Utils.handlePopup(e, config.entities.energy_cost_sell),
											false,
										)}`}
			${createTextWithPopup(
				'prepaid',
				31.5,
				253,
				!config.show_grid || !data.statePrepaidUnits.isValid(),
				config.entities?.prepaid_units ? 'st3' : 'st12',
				gridColour,
				Utils.formatNumberLocale(data.statePrepaidUnits.toNum(1), 1),
				(e) => Utils.handlePopup(e, config.entities.prepaid_units),
				true,
			)}
			${config.show_grid && three_phase && !stabilizers
				? [
						[data.gridPower, config.entities.grid_ct_power_172],
						[data.gridPowerL2, config.entities.grid_ct_power_L2],
						[data.gridPowerL3, config.entities.grid_ct_power_L3],
					].map(([power, entityId], i) =>
						entityId
							? renderPhasePower(
									'grid-power',
									106,
									i,
									power,
									gridColour,
									auto_scale,
									decimalPlaces,
									entityId as string,
								)
							: '',
					)
				: ''}
		</svg>
	`;
};
