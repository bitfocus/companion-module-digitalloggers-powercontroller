export const DEFAULT_POLLING = 5000
export const MIN_POLLING = 250

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the power controller',
			width: 8,
			default: '',
			minLength: 1,
		},
		{
			type: 'checkbox',
			id: 'secure',
			label: 'Use a secure connection (HTTPS)',
			width: 4,
			default: true,
		},
		{
			type: 'textinput',
			id: 'username',
			label: 'Username',
			width: 4,
			default: 'admin',
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Password',
			width: 4,
			default: '1234',
		},
		{
			type: 'number',
			id: 'interval',
			label: 'Polling interval (ms)',
			description: '0 turns polling off. Changes made outside Companion are not seen then.',
			width: 4,
			default: DEFAULT_POLLING,
			min: 0,
			max: 3_600_000,
		},
	]
}
