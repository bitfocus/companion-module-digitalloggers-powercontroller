export const getOutletField = (outlets) => ({
	type: 'dropdown',
	id: 'outlet',
	label: 'Outlet',
	default: 1,
	choices: outlets.map(({ name }, i) => ({ id: i + 1, label: name })),
})

export function getActions(instance, outlets) {
	const options = [getOutletField(outlets)]
	return {
		outletOn: {
			name: 'Turn Outlet On',
			options,
			callback: ({ options }) => instance.device?.setOutlet(Number(options.outlet), true),
		},
		outletOff: {
			name: 'Turn Outlet Off',
			options,
			callback: ({ options }) => instance.device?.setOutlet(Number(options.outlet), false),
		},
		outletCycle: {
			name: 'Cycle Outlet',
			options,
			callback: ({ options }) => instance.device?.cycleOutlet(Number(options.outlet)),
		},
		outletOnAll: {
			name: 'Turn All Outlets On',
			options: [],
			callback: () => instance.device?.setAllOutlets(true),
		},
		outletOffAll: {
			name: 'Turn All Outlets Off',
			options: [],
			callback: () => instance.device?.setAllOutlets(false),
		},
	}
}
