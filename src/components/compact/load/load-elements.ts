// load-elements.ts
import { svg, html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { guard } from 'lit/directives/guard.js';
import { localize } from '../../../localize/localize';
import { renderLoadRows } from './load-rows';
import { renderPhasePower } from '../../../helpers/render-phase-power';
import { Utils } from '../../../helpers/utils';
import { DataDto, sunsynkPowerFlowCardConfig } from '../../../types';
import { UnitOfPower } from '../../../const';
import { renderIcon } from '../../../helpers/render-icon';
import { renderStaticLoadIcon } from '../../shared/load/render-static-load-icon';
import { getCompactLayoutIconConfigs } from '../../shared/load/icon-configs';
import { createTextWithPopup, renderText } from '../../../helpers/text-utils';
import {
	hasStabilizers,
	isFramed,
	renderPhaseFrame,
	renderPhaseRows,
	volts,
	watts,
} from '../../../helpers/phase-layout';
import { renderPath } from '../../../helpers/render-path';
import { renderCircle } from '../../../helpers/render-circle';

export const renderLoadElements = (
	data: DataDto,
	config: sunsynkPowerFlowCardConfig,
) => {
	const {
		additionalLoad,
		largeFont,
		dynamicColourEssentialLoad1,
		dynamicColourEssentialLoad2,
		dynamicColourEssentialLoad3,
		decimalPlaces,
		loadColour,
		flowColour,
		solarColour,
		batteryColour,
		essentialPower,
	} = data;

	const {
		auto_scale,
		load1_name,
		load1_switch,
		load2_name,
		load3_name,
		dynamic_colour,
	} = config.load;

	const sameAsGrid = hasStabilizers(data) && !!config.inverter.three_phase;
	const framed = sameAsGrid && isFramed(config);
	const phaseRows = [
		[data.inverterVoltage, 'inverter_voltage_154', data.loadPowerL1, 'load_power_L1'],
		[data.inverterVoltageL2, 'inverter_voltage_L2', data.loadPowerL2, 'load_power_L2'],
		[data.inverterVoltageL3, 'inverter_voltage_L3', data.loadPowerL3, 'load_power_L3'],
	].map(([voltage, voltageKey, power, powerKey]) => [
		{
			id: 'load-voltage',
			x: 330,
			text: volts(voltage as string),
			entityId: framed ? undefined : config.entities?.[voltageKey as string],
		},
		{
			id: 'load-power',
			x: framed ? 386 : 389,
			text: watts(power as string, auto_scale, decimalPlaces),
			entityId: config.entities?.[powerKey as string],
		},
	]);

	return html`
		<!-- Load Elements -->
		<svg id="Load" style="overflow: visible" x="${config.wide ? '30%' : '0%'}">
			${framed
				? renderPhaseFrame(290, 103, dynamic_colour ? flowColour : loadColour)
				: ''}
			${sameAsGrid
				? renderPhaseRows(framed ? 297 : 279, phaseRows, loadColour, framed)
				: ''}
			<rect
				display="${framed ? 'none' : 'inline'}"
				x="304"
				y="203.5"
				width="70"
				height="30"
				rx="4.5"
				ry="4.5"
				fill="none"
				stroke="${dynamic_colour ? flowColour : loadColour}"
				pointer-events="all"
			/>
			<svg id="Esential-Load1" style="overflow: visible">
				<rect
					id="es-load1"
					x="406"
					y="116.5"
					width="70"
					height="30"
					rx="4.5"
					ry="4.5"
					fill="none"
					stroke="${dynamicColourEssentialLoad1}"
					pointer-events="all"
					display="${[1, 2, 3].includes(additionalLoad) ? 'inline' : 'none'}"
				/>
				${renderText(
					'es-load1',
					441,
					108,
					[1, 2, 3].includes(additionalLoad),
					'st3',
					dynamicColourEssentialLoad1,
					load1_name,
				)}
				${createTextWithPopup(
					'ess_load1',
					440,
					133,
					[1, 2, 3].includes(additionalLoad) &&
						data.stateEssentialLoad1.isValid(),
					`${largeFont !== true ? 'st14' : 'st4'} st8`,
					dynamicColourEssentialLoad1,
					data.stateEssentialLoad1?.toPowerString(auto_scale, decimalPlaces),
					(e) => Utils.handlePopup(e, config.entities.essential_load1),
				)}
				${createTextWithPopup(
					'ess_load1_extra',
					448,
					157,
					!!config.entities?.essential_load1_extra &&
						[1, 2, 3].includes(additionalLoad) &&
						data.stateEssentialLoad1Extra.isValid(),
					'st3 left-align',
					dynamicColourEssentialLoad1,
					`${Utils.formatNumberLocale(
						data.stateEssentialLoad1Extra.toNum(1),
						1,
					)} ${data.stateEssentialLoad1Extra?.getUOM()}`,
					(e) => Utils.handlePopup(e, config.entities.essential_load1_extra),
				)}
				<g
					display="${[0, 4, 5, 6].includes(additionalLoad) ? 'none' : 'inline'}"
				>
					${renderIcon(
						load1_switch,
						data.iconEssentialLoad1,
						'essload1-icon',
						371,
						114,
					)}
				</g>
			</svg>
			<svg id="Esential-Load2" style="overflow: visible">
				<rect
					id="es-load2"
					x="406"
					y="290"
					width="70"
					height="30"
					rx="4.5"
					ry="4.5"
					fill="none"
					stroke="${dynamicColourEssentialLoad2}"
					pointer-events="all"
					display="${additionalLoad === 2 ? 'inline' : 'none'}"
				/>
				${renderText(
					'es-load2',
					441,
					330.5,
					additionalLoad === 2,
					'st3',
					dynamicColourEssentialLoad2,
					load2_name,
				)}
				${createTextWithPopup(
					'ess_load2',
					440,
					306.5,
					additionalLoad === 2 && data.stateEssentialLoad2.isValid(),
					`${largeFont !== true ? 'st14' : 'st4'} st8`,
					dynamicColourEssentialLoad2,
					data.stateEssentialLoad2?.toPowerString(auto_scale, decimalPlaces),
					(e) => Utils.handlePopup(e, config.entities.essential_load2),
				)}
				${createTextWithPopup(
					'ess_load2_extra',
					448,
					282,
					!!config.entities?.essential_load2_extra &&
						additionalLoad === 2 &&
						data.stateEssentialLoad2Extra.isValid(),
					'st3 left-align',
					dynamicColourEssentialLoad2,
					`${Utils.formatNumberLocale(
						data.stateEssentialLoad2Extra.toNum(1),
						1,
					)} ${data.stateEssentialLoad2Extra?.getUOM()}`,
					(e) => Utils.handlePopup(e, config.entities.essential_load2_extra),
				)}
				<g display="${additionalLoad === 2 ? 'inline' : 'none'}">
					${renderIcon(
						config.load.load2_switch,
						data.iconEssentialLoad2,
						'essload2-icon',
						371,
						288,
					)}
				</g>
			</svg>
			<svg id="Esential-Load3" style="overflow: visible">
				<rect
					id="es-load2"
					x="405"
					y="290"
					width="35"
					height="20"
					rx="4.5"
					ry="4.5"
					fill="none"
					stroke="${data.dynamicColourEssentialLoad2}"
					pointer-events="all"
					display="${additionalLoad === 3 ? 'inline' : 'none'}"
				/>
				<rect
					id="es-load3"
					x="441"
					y="290"
					width="35"
					height="20"
					rx="4.5"
					ry="4.5"
					fill="none"
					stroke="${data.dynamicColourEssentialLoad3}"
					pointer-events="all"
					display="${additionalLoad === 3 ? 'inline' : 'none'}"
				/>
				${renderText(
					'es-load2',
					438,
					320,
					additionalLoad === 3,
					'st3 st8 right-align',
					dynamicColourEssentialLoad2,
					load2_name,
				)}
				${renderText(
					'es-load3',
					444,
					320,
					additionalLoad === 3,
					'st3 st8 left-align',
					dynamicColourEssentialLoad3,
					load3_name,
				)}
				<g display="${additionalLoad === 3 ? 'inline' : 'none'}">
					${renderIcon(
						config.load.load2_switch,
						data.iconEssentialLoad2,
						'essload2-small-icon',
						412,
						264,
					)}
				</g>
				<g display="${additionalLoad === 3 ? 'inline' : 'none'}">
					${renderIcon(
						config.load.load3_switch,
						data.iconEssentialLoad3,
						'essload3-small-icon',
						449,
						264,
					)}
				</g>
				${createTextWithPopup(
					'ess_load2_extra',
					438,
					332,
					!!config.entities?.essential_load2_extra &&
						additionalLoad === 3 &&
						data.stateEssentialLoad2Extra.isValid(),
					'st3 right-align',
					dynamicColourEssentialLoad2,
					`${Utils.formatNumberLocale(
						data.stateEssentialLoad2Extra.toNum(1),
						1,
					)} ${data.stateEssentialLoad2Extra?.getUOM()}`,
					(e) => Utils.handlePopup(e, config.entities.essential_load2_extra),
				)}
				${createTextWithPopup(
					'ess_load3_extra',
					444,
					332,
					!!config.entities?.essential_load3_extra &&
						additionalLoad === 3 &&
						data.stateEssentialLoad3Extra.isValid(),
					'st3 left-align',
					dynamicColourEssentialLoad3,
					`${Utils.formatNumberLocale(
						data.stateEssentialLoad3Extra.toNum(1),
						1,
					)} ${data.stateEssentialLoad3Extra?.getUOM()}`,
					(e) => Utils.handlePopup(e, config.entities.essential_load3_extra),
				)}
				${createTextWithPopup(
					'ess_load4',
					423,
					301,
					additionalLoad === 3 && data.stateEssentialLoad2.isValid(),
					'st3',
					dynamicColourEssentialLoad2,
					data.stateEssentialLoad2?.toPowerString(auto_scale, decimalPlaces),
					(e) => Utils.handlePopup(e, config.entities.essential_load2),
				)}
				${createTextWithPopup(
					'ess_load4',
					459,
					301,
					additionalLoad === 3 && data.stateEssentialLoad3.isValid(),
					'st3',
					dynamicColourEssentialLoad3,
					data.stateEssentialLoad3?.toPowerString(auto_scale, decimalPlaces),
					(e) => Utils.handlePopup(e, config.entities.essential_load3),
				)}
			</svg>
			${additionalLoad >= 4 ? renderLoadRows(data, config) : ''}
			${renderText(
				'daily_load',
				[2, 3, 4, 5, 6].includes(additionalLoad) ? (framed ? '397' : '365') : '412',
				[2, 3, 4, 5, 6].includes(additionalLoad) ? (framed ? '173' : '189') : '282.1',
				!data.loadShowDaily,
				'st3 left-align',
				loadColour,
				config.load.label_daily_load || localize('common.daily_load'),
				true,
			)}
			${config.inverter.three_phase && !sameAsGrid
				? [
						[data.loadPowerL1, config.entities?.load_power_L1],
						[data.loadPowerL2, config.entities?.load_power_L2],
						[data.loadPowerL3, config.entities?.load_power_L3],
					].map(([power, entityId], i) =>
						entityId
							? renderPhasePower(
									'load-power',
									305,
									i,
									power,
									loadColour,
									auto_scale,
									decimalPlaces,
									entityId as string,
								)
							: '',
					)
				: ''}
			<svg id="load-flow">
				${renderPath(
					'es-line',
					config.wide ? 'M 304 218.5 L 117 218.5' : `M ${framed ? 290 : 304} 218.5 L 264.7 218.5`,
					true,
					dynamic_colour ? flowColour : loadColour,
					data.loadLineWidth,
				)}
				${renderCircle(
					'es-dot',
					Math.min(
						2 + data.loadLineWidth + Math.max(data.minLineWidth - 2, 0),
						8,
					),
					essentialPower === 0 || essentialPower < 0
						? 'transparent'
						: `${dynamic_colour ? flowColour : loadColour}`,
					data.durationCur['load'],
					'1;0',
					'#es-line',
					config.load.invert_flow === true,
				)}
				${renderCircle(
					'es-dot',
					Math.min(
						2 + data.loadLineWidth + Math.max(data.minLineWidth - 2, 0),
						8,
					),
					essentialPower === 0 || essentialPower > 0
						? 'transparent'
						: `${dynamic_colour ? flowColour : loadColour}`,
					data.durationCur['load'],
					'0;1',
					'#es-line',
					config.load.invert_flow,
				)}
			</svg>
			<svg id="load-flow1">
				${renderPath(
					'es-line1',
					`M ${framed ? 393 : 374} 218.5 L ${framed ? 407 : 402.38} 218.5`,
					true,
					dynamic_colour ? flowColour : loadColour,
					data.loadLineWidth,
				)}
				${renderCircle(
					'es-dot',
					Math.min(
						2 + data.loadLineWidth + Math.max(data.minLineWidth - 2, 0),
						8,
					),
					essentialPower === 0 || essentialPower < 0
						? 'transparent'
						: `${dynamic_colour ? flowColour : loadColour}`,
					data.durationCur['load'],
					'0;1',
					'#es-line1',
					config.load.invert_flow === true,
				)}
				${renderCircle(
					'es-dot',
					Math.min(
						2 + data.loadLineWidth + Math.max(data.minLineWidth - 2, 0),
						8,
					),
					essentialPower === 0 || essentialPower > 0
						? 'transparent'
						: `${dynamic_colour ? flowColour : loadColour}`,
					data.durationCur['load'],
					'1;0',
					'#es-line1',
					config.load.invert_flow === true,
				)}
			</svg>
			${renderPath(
				'es-load1',
				'M 441 180 L 441 147',
				additionalLoad === 1,
				data.load1Colour,
				1,
			)}
			${renderPath(
				'es-load1',
				'M 441 180 L 441 147',
				[2, 3].includes(additionalLoad),
				data.load1Colour,
				1,
			)}
			${renderPath(
				'es-load2',
				'M 441 290 L 441 257',
				[2, 3].includes(additionalLoad),
				data.load2Colour,
				1,
			)}
			<a
				href="#"
				@click=${config.load?.navigate
					? (e) => Utils.handleNavigation(e, config.load.navigate)
					: null}
			>
				<svg
					id="essen"
					x="${data.essIconSize === 1 ? '405' : '402'}"
					y="${data.essIconSize === 1 ? '186' : '177.5'}"
					width="${data.essIconSize === 1 ? '75' : '79'}"
					height="${data.essIconSize === 1 ? '75' : '79'}"
					viewBox="0 0 24 24"
				>
					<defs>
						<linearGradient
							id="Lg-esscompact"
							x1="0%"
							x2="0%"
							y1="100%"
							y2="0%"
						>
							<stop
								offset="0%"
								stop-color="${data.gridPercentage > 0
									? data.gridColour
									: data.batteryPercentage > 0
										? batteryColour
										: solarColour}"
							/>
							<stop
								offset="${data.gridPercentage}%"
								stop-color="${data.gridPercentage > 0
									? data.gridColour
									: data.batteryPercentage > 0
										? batteryColour
										: solarColour}"
							/>
							<stop
								offset="${data.gridPercentage}%"
								stop-color="${data.batteryPercentage > 0
									? batteryColour
									: solarColour}"
							/>
							<stop
								offset="${data.gridPercentage + data.batteryPercentage}%"
								stop-color="${data.batteryPercentage > 0
									? batteryColour
									: solarColour}"
							/>
							<stop
								offset="${data.gridPercentage + data.batteryPercentage}%"
								stop-color="${solarColour}"
							/>
							<stop offset="100%" stop-color="${solarColour}" />
						</linearGradient>
					</defs>
					<path
						fill="${dynamic_colour ? `url(#Lg-esscompact)` : loadColour}"
						d="${data.essIcon}"
					/>
				</svg>
			</a>
			${createTextWithPopup(
				'daily_load_value',
				[2, 3, 4, 5, 6].includes(additionalLoad) ? (framed ? '397' : '365') : '412',
				[2, 3, 4, 5, 6].includes(additionalLoad) ? (framed ? '159' : '175') : '267.9',
				!data.loadShowDaily || !data.stateDayLoadEnergy.isValid(),
				'st10 left-align',
				loadColour,
				data.stateDayLoadEnergy?.toPowerString(true, data.decimalPlacesEnergy),
				(e) => Utils.handlePopup(e, config.entities.day_load_energy_84),
				true,
			)}
			${config.entities?.essential_power &&
			config.entities.essential_power !== 'none'
				? svg`
                    ${createTextWithPopup(
											'ess_power',
											framed ? 341.5 : 340.1,
											framed ? 184 : 219.2,
											true,
											`${largeFont !== true ? 'st14' : 'st4'} st8`,
											loadColour,
											auto_scale
												? `${Utils.convertValue(essentialPower, decimalPlaces) || 0}`
												: `${essentialPower || 0} ${UnitOfPower.WATT}`,
											(e) =>
												Utils.handlePopup(e, config.entities.essential_power),
										)}`
				: svg`
                    ${renderText(
											'ess_power',
											framed ? 341.5 : 340.1,
											framed ? 184 : 219.2,
											true,
											`${largeFont !== true ? 'st14' : 'st4'} st8`,
											loadColour,
											auto_scale
												? `${Utils.convertValue(essentialPower, decimalPlaces) || 0}`
												: `${essentialPower || 0} ${UnitOfPower.WATT}`,
										)}`}
			${guard(
				[
					data.additionalLoad,
					data.showAux,
					data.iconEssentialLoad1,
					data.iconEssentialLoad2,
					// Include dynamic colours so icon fill updates when they change
					data.dynamicColourEssentialLoad1,
					data.dynamicColourEssentialLoad2,
				],
				() =>
					repeat(
						getCompactLayoutIconConfigs(data),
						(iconConfig) => iconConfig.id,
						(iconConfig) => renderStaticLoadIcon(data, iconConfig),
					),
			)}
		</svg>
	`;
};
