export function getVariables(outlets) {
	return Object.fromEntries(
		outlets.flatMap((_, i) => [
			[`outlet_${i + 1}_name`, { name: `Outlet ${i + 1} Name` }],
			[`outlet_${i + 1}_state`, { name: `Outlet ${i + 1} State` }],
		]),
	)
}

export function getVariableValues(outlets) {
	return Object.fromEntries(
		outlets.flatMap(({ name, state }, i) => [
			[`outlet_${i + 1}_name`, name],
			[`outlet_${i + 1}_state`, state],
		]),
	)
}
