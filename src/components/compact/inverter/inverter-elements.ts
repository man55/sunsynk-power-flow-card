// inverter-elements.ts
import { svg, html } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { localize } from '../../../localize/localize';
import { Utils } from '../../../helpers/utils';
import {
	AutarkyType,
	DataDto,
	sunsynkPowerFlowCardConfig,
} from '../../../types';
import { icons } from '../../../helpers/icons';
import {
	UnitOfElectricalCurrent,
	UnitOfElectricPotential,
} from '../../../const';
import { globalData } from '../../../helpers/globals';
import { hasStabilizers, isFramed } from '../../../helpers/phase-layout';
import { createTextWithPopup, renderText } from '../../../helpers/text-utils';

// mdi:thermometer
const THERMOMETER =
	'M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z';

export const renderInverterElements = (
	data: DataDto,
	inverterImg: string,
	config: sunsynkPowerFlowCardConfig,
) => {
	const { inverterColour, enableAutarky, enableTimer, } = data;

	const { three_phase } = config.inverter;

	const timerId = config.entities.use_timer_248;
	const timerOn = data.stateUseTimer.state === 'on';
	const showTimer =
		enableTimer !== 'no' && (timerOn || data.stateUseTimer.state === 'off');
	const toggleTimer = (e: Event) => {
		e.preventDefault();
		e.stopPropagation();
		const question = localize(
			timerOn ? 'common.timer_confirm_off' : 'common.timer_confirm_on',
		);
		if (window.confirm(question)) {
			globalData.hass?.callService('homeassistant', 'toggle', {
				entity_id: timerId,
			});
		}
	};

	return html`
		<!-- Inverter Elements -->
		<svg
			id="Inverter"
			style="overflow: visible"
			x="${config.wide ? '10%' : '0%'}"
		>
			${renderText(
				'autarkye_value',
				127,
				260,
				enableAutarky === AutarkyType.No,
				enableAutarky === AutarkyType.Energy ? 'st4 st8 left-align' : 'st12',
				inverterColour,
				`${data.autarkyEnergy}%`,
				true,
			)}
			${renderText(
				'ratioe_value',
				173,
				260,
				enableAutarky === AutarkyType.No,
				enableAutarky === AutarkyType.Energy ? 'st4 st8 left-align' : 'st12',
				inverterColour,
				`${data.ratioEnergy}%`,
				true,
			)}
			${renderText(
				'autarkyp_value',
				127,
				260,
				enableAutarky === AutarkyType.No,
				enableAutarky === AutarkyType.Power ? 'st4 st8 left-align' : 'st12',
				inverterColour,
				`${data.autarkyPower}%`,
				true,
			)}
			${renderText(
				'ratiop_value',
				173,
				260,
				enableAutarky === AutarkyType.No,
				enableAutarky === AutarkyType.Power ? 'st4 st8 left-align' : 'st12',
				inverterColour,
				`${data.ratioPower}%`,
				true,
			)}
			${renderText(
				'autarky',
				127,
				273,
				enableAutarky === AutarkyType.No,
				'st3 left-align',
				inverterColour,
				config.inverter.label_autarky || localize('common.autarky'),
				true,
			)}
			${renderText(
				'ratio',
				173,
				273,
				enableAutarky === AutarkyType.No,
				'st3 left-align',
				inverterColour,
				config.inverter.label_ratio || localize('common.ratio'),
				true,
			)}
			<circle
				id="standby"
				cx="220"
				cy="260"
				r="3.5"
				fill="${data.inverterStateColour}"
			/>
			${guard(
				[
					inverterColour,
					data.genericInverterImage,
					Boolean(config.inverter?.navigate),
				],
				() =>
					config.inverter?.navigate
						? svg`
							<a href="#" @click=${(e) => Utils.handleNavigation(e, config.inverter.navigate)}>
								<svg x="213.5" y="179.5" width="54"
									height="79" viewBox="0 0 74 91" preserveAspectRatio="xMidYMid meet"
									opacity="${!data.genericInverterImage ? 0 : 1}">
									<g transform="translate(0.000000,91.000000) scale(0.100000,-0.100000)"
									fill="${inverterColour}" stroke="none">
										<path d="${icons.inverter}"/>
									</g>
								</svg>
							</a>`
						: svg`
							<svg x="213.5" y="179.5" width="54"
								height="79" viewBox="0 0 74 91" preserveAspectRatio="xMidYMid meet"
								opacity="${!data.genericInverterImage ? 0 : 1}">
								<g transform="translate(0.000000,91.000000) scale(0.100000,-0.100000)"
								fill="${inverterColour}" stroke="none">
									<path d="${icons.inverter}"/>
								</g>
							</svg>`,
			)}
			${showTimer
				? svg`
                    <a id="timer_toggle" href="#" role="switch" aria-checked="${timerOn}" @click=${toggleTimer}>
                        <rect x="279" y="295" width="40" height="26" fill="transparent" pointer-events="all"/>
                        <rect x="285" y="300" width="28" height="16" rx="8" ry="8"
                            fill="${timerOn ? '#4caf50' : '#5a5a5a'}"/>
                        <circle cx="${timerOn ? 305 : 293}" cy="308" r="6" fill="#ffffff"/>
                    </a>`
				: ''}
			${createTextWithPopup(
				'timer_text',
				320,
				309,
				showTimer,
				'st14 left-align',
				inverterColour,
				localize('common.timer'),
				(e) => Utils.handlePopup(e, timerId),
			)}
			${guard(
				[
					inverterImg,
					data.genericInverterImage,
					Boolean(config.inverter?.navigate),
				],
				() =>
					config.inverter?.navigate
						? svg`
							<a href="#" @click=${(e) => Utils.handleNavigation(e, config.inverter.navigate)}>
								<image x="212" y="180" width="54" height="72"
								class="${!data.genericInverterImage ? '' : 'st12'}"
								href="${inverterImg}"
								preserveAspectRatio="none"/>
							</a>`
						: svg`
							<image x="212" y="180" width="54" height="72"
							class="${!data.genericInverterImage ? '' : 'st12'}"
							href="${inverterImg}"
							preserveAspectRatio="none"/>`,
			)}
			${config.entities?.radiator_temp_91 && data.stateRadiatorTemp.isValid()
				? svg`
                    <a href="#" @click=${(e) => Utils.handlePopup(e, config.entities.radiator_temp_91)}>
                        <rect x="216" y="222" width="46" height="22" fill="transparent" pointer-events="all"/>
                        <svg x="218" y="225.5" width="14" height="14" viewBox="0 0 24 24">
                            <path d="${THERMOMETER}" fill="#3c3c3c"/>
                        </svg>
                        <text id="ac_temp" x="231" y="233" class="st14 left-align st8" fill="#3c3c3c">${Utils.formatNumberLocale(data.stateRadiatorTemp.toNum(1), 1)}°</text>
                    </a>`
				: ''}
			<a
				href="#"
				@click=${(e) => Utils.handlePopup(e, data.inverterProg.entityID)}
			>
				<svg
					id="prog_grid_on"
					x="365"
					y="299"
					width="20"
					height="18"
					viewBox="0 0 24 24"
				>
					<path
						display="${data.inverterProg.show === false || enableTimer === 'no'
							? 'none'
							: ''}"
						class="${data.inverterProg.charge === 'none' ||
						(data.stateUseTimer.state != 'off' &&
							data.stateUseTimer.state != 'on')
							? 'st12'
							: ''}"
						fill="${inverterColour}"
						d="${icons.progGridOn}"
					/>
				</svg>
				<svg
					id="prog_grid_off"
					x="365"
					y="299"
					width="20"
					height="18"
					viewBox="0 0 24 24"
				>
					<path
						display="${data.inverterProg.show === false || enableTimer === 'no'
							? 'none'
							: ''}"
						class="${data.inverterProg.charge === 'none' &&
						(data.stateUseTimer.state === 'off' ||
							data.stateUseTimer.state === 'on')
							? ''
							: 'st12'}"
						fill="${inverterColour}"
						d="${icons.progGridOff}"
					/>
				</svg>
			</a>
			${createTextWithPopup(
				'inverter_voltage_154',
				hasStabilizers(data) && isFramed(config) ? 290 : 270.2,
				hasStabilizers(data) && isFramed(config) ? 147 : 168.2,
				(hasStabilizers(data) && !isFramed(config)) ||
					config.entities.inverter_voltage_154 === 'none' ||
					!config.entities.inverter_voltage_154,
				'st3 left-align',
				inverterColour,
				`${Utils.formatNumberLocale(data.inverterVoltage, 0)}` +
					`${
						three_phase && config.entities?.inverter_voltage_L2
							? ' | ' + Utils.formatNumberLocale(data.inverterVoltageL2, 0)
							: ''
					}` +
					`${
						three_phase && config.entities?.inverter_voltage_L3
							? ' | ' + Utils.formatNumberLocale(data.inverterVoltageL3, 0)
							: ''
					}` +
					` ${UnitOfElectricPotential.VOLT}`,
				(e) => Utils.handlePopup(e, config.entities.inverter_voltage_154),
				true,
			)}
			${createTextWithPopup(
				'load_frequency_192',
				hasStabilizers(data) && isFramed(config) ? 290 : 270.2,
				hasStabilizers(data) && isFramed(config) ? 157 : 192.6,
				config.entities.load_frequency_192 === 'none' ||
					!config.entities.load_frequency_192,
				'st3 left-align',
				inverterColour,
				`${Utils.formatNumberLocale(data.loadFrequency, 2)} Hz`,
				(e) => Utils.handlePopup(e, config.entities.load_frequency_192),
				true,
			)}
			${createTextWithPopup(
				'inverter_current_164',
				270.2,
				180.4,
				config.entities.inverter_current_164 === 'none' ||
					!config.entities.inverter_current_164,
				'st3 left-align',
				inverterColour,
				`${Utils.formatNumberLocale(data.inverterCurrent, 1)}` +
					`${
						three_phase && config.entities?.inverter_current_L2
							? ' | ' + Utils.formatNumberLocale(data.inverterCurrentL2, 1)
							: ''
					}` +
					`${
						three_phase && config.entities?.inverter_current_L3
							? ' | ' + Utils.formatNumberLocale(data.inverterCurrentL3, 1)
							: ''
					}` +
					` ${UnitOfElectricalCurrent.AMPERE}`,
				(e) => Utils.handlePopup(e, config.entities.inverter_current_164),
				true,
			)}
			${createTextWithPopup(
				'dc_temp',
				173,
				180.4,
				!!(
					config.entities?.dc_transformer_temp_90 &&
					data.stateDCTransformerTemp.isValid()
				),
				'st3 left-align',
				inverterColour,
				`DC: ${Utils.formatNumberLocale(data.stateDCTransformerTemp.toNum(1), 1)}°`,
				(e) => Utils.handlePopup(e, config.entities.dc_transformer_temp_90),
				false,
			)}
		</svg>
	`;
};
