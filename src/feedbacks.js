import { combineRgb } from '@companion-module/base'
import { getOutletField } from './actions.js'

export const STATUS_STYLE = { color: combineRgb(255, 255, 255), bgcolor: combineRgb(255, 0, 0) }

export function getFeedbacks(instance, outlets) {
	return {
		outletStatus: {
			type: 'boolean',
			name: 'Outlet Status',
			description: 'The outlet is on, or off',
			defaultStyle: STATUS_STYLE,
			options: [
				getOutletField(outlets),
				{
					type: 'dropdown',
					id: 'option',
					label: 'State',
					default: 'On',
					choices: [
						{ id: 'On', label: 'On' },
						{ id: 'Off', label: 'Off' },
					],
				},
			],
			callback: ({ options }) => instance.device?.outlets[options.outlet - 1]?.state === options.option,
		},
	}
}
