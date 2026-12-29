import { combineRgb } from '@companion-module/base'
import { STATUS_STYLE } from './feedbacks.js'

const KINDS = [
	['outletOn', 'On', 'Turn On', 'OUTLET ON'],
	['outletOff', 'Off', 'Turn Off', 'OUTLET OFF'],
	['outletCycle', 'On', 'Cycle', 'OUTLET CYCLE'],
]

export function getPresets(outlets) {
	const preset = (name, text, actionId, options = {}, feedbacks = []) => ({
		type: 'simple',
		name,
		style: { text, size: 14, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
		steps: [{ down: [{ actionId, options }], up: [] }],
		feedbacks,
	})
	const presets = {}
	outlets.forEach(({ name }, i) => {
		const outlet = i + 1
		for (const [actionId, state, label, text] of KINDS)
			presets[`${actionId}_${outlet}`] = preset(`${label} ${outlet}`, `${text}\n${name}`, actionId, { outlet }, [
				{ feedbackId: 'outletStatus', options: { outlet, option: state }, style: STATUS_STYLE },
			])
	})
	presets.outletOnAll = preset('Turn All On', 'ALL OUTLETS\nON', 'outletOnAll')
	presets.outletOffAll = preset('Turn All Off', 'ALL OUTLETS\nOFF', 'outletOffAll')
	return { presets, structure: [{ id: 'outlets', name: 'Outlet Control', definitions: Object.keys(presets) }] }
}
