import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { MIN_POLLING, getConfigFields } from './config.js'
import { PowerController } from './controller.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariables, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class PowerControllerInstance extends InstanceBase {
	/** @type {PowerController | undefined} */
	device

	async init(config, _isFirstInit, secrets) {
		await this.configUpdated(config, secrets)
	}

	async configUpdated(config, secrets) {
		await this.destroy()
		this.device = new PowerController(
			{
				host: config.host,
				secure: config.secure,
				username: config.username,
				password: secrets?.password,
				polling: config.interval && Math.max(config.interval, MIN_POLLING),
			},
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onOutlets: () => this.#showOutlets(),
				onStates: () => this.#showStates(),
			},
		)
		this.#showOutlets()
		this.#showStates()
		void this.device.poll()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showOutlets() {
		const { outlets } = this.device
		this.setActionDefinitions(getActions(this, outlets))
		this.setFeedbackDefinitions(getFeedbacks(this, outlets))
		this.setVariableDefinitions(getVariables(outlets))
		const { structure, presets } = getPresets(outlets)
		this.setPresetDefinitions(structure, presets)
	}

	#showStates() {
		this.setVariableValues(getVariableValues(this.device.outlets))
		this.checkFeedbacks('outletStatus')
	}
}
