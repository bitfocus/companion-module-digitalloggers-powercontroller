import http from 'node:http'
import https from 'node:https'
import { InstanceStatus } from '@companion-module/base'

const TIMEOUT = 5000
const RETRY = 10_000
const DEFAULT_OUTLETS = 8

const API = '/restapi/relay/outlets/'

export class PowerController {
	/** @type {{ name: string, state: '' | 'On' | 'Off' }[]} */
	outlets = Array.from({ length: DEFAULT_OUTLETS }, (_, i) => newOutlet(i))

	#base
	#login
	#polling
	#events
	#timer
	#abort = new AbortController()
	#namesRead = false

	/**
	 * @param {{ host: string, secure: boolean, username?: string, password?: string, polling: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onOutlets: Function, onStates: Function }} events
	 */
	constructor({ host, secure, username, password, polling }, events) {
		this.#events = events
		this.#polling = polling
		this.#login = `${username ?? ''}:${password ?? ''}`
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the power controller')
			return
		}
		this.#base = `${secure ? 'https' : 'http'}://${host.includes(':') ? `[${host}]` : host}`
		events.onStatus(InstanceStatus.Connecting)
	}

	destroy() {
		clearTimeout(this.#timer)
		this.#abort.abort()
	}

	/** Reads the names and states of the outlets, and keeps reading the states */
	async poll() {
		if (!this.#base) return
		let wait = this.#polling
		try {
			const states = await this.#read('physical_state')
			if (states.length !== this.outlets.length) {
				this.outlets = states.map((_, i) => newOutlet(i))
				this.#namesRead = false
			}
			states.forEach((on, i) => (this.outlets[i].state = on === true ? 'On' : 'Off'))
			if (!this.#namesRead) {
				const names = await this.#read('name')
				this.outlets.forEach((outlet, i) => (outlet.name = String(names[i] ?? outlet.name)))
				this.#namesRead = true
				this.#events.onOutlets()
			}
			this.#events.onStatus(InstanceStatus.Ok)
			this.#events.onStates()
		} catch (err) {
			this.#failed('Reading the outlets', err)
			// The names may have changed when the controller is back
			this.#namesRead = false
			wait = Math.max(wait, RETRY)
		}
		if (wait && !this.#abort.signal.aborted) this.#timer = setTimeout(() => this.poll(), wait)
	}

	async setOutlet(number, on) {
		const outlet = this.outlets[number - 1]
		if (!outlet) {
			this.#events.onLog('warn', `There is no outlet ${number}`)
			return
		}
		// The outlets can take a moment, so show the new state right away
		outlet.state = on ? 'On' : 'Off'
		this.#events.onStates()
		await this.#command('PUT', `${number - 1}/state/`, `value=${on}`)
	}

	async setAllOutlets(on) {
		await Promise.all(this.outlets.map((_, i) => this.setOutlet(i + 1, on)))
	}

	async cycleOutlet(number) {
		await this.#command('POST', `${number - 1}/cycle/`)
	}

	async #command(method, path, body) {
		if (!this.#base) return
		try {
			await this.#request(method, path, body)
		} catch (err) {
			this.#failed('Command', err)
		}
	}

	async #read(property) {
		const values = JSON.parse(await this.#request('GET', `all;/${property}/`))
		if (!Array.isArray(values) || !values.length) throw new Error('The device did not report any outlets')
		return values
	}

	/** Not fetch, because the controllers have a self-signed certificate */
	#request(method, path, body) {
		return new Promise((resolve, reject) => {
			const request = (this.#base.startsWith('https') ? https : http).request(
				`${this.#base}${API}${path}`,
				{
					method,
					auth: this.#login,
					rejectUnauthorized: false,
					headers:
						method === 'GET'
							? { Accept: 'application/json' }
							: {
									'X-CSRF': 'x',
									'Content-Length': Buffer.byteLength(body ?? ''),
									...(body && { 'Content-Type': 'application/x-www-form-urlencoded' }),
								},
					signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
				},
				async (response) => {
					try {
						let text = ''
						for await (const chunk of response) text += chunk
						if (response.statusCode >= 400) throw new HttpError(response.statusCode)
						resolve(text)
					} catch (err) {
						reject(err)
					}
				},
			)
			request.on('error', reject)
			request.end(body)
		})
	}

	#failed(what, err) {
		if (this.#abort.signal.aborted) return
		const reason = describe(err)
		const status = err.status === 401 ? InstanceStatus.AuthenticationFailure : InstanceStatus.ConnectionFailure
		this.#events.onStatus(status, reason)
		this.#events.onLog('warn', `${what} failed: ${reason}`)
	}
}

class HttpError extends Error {
	constructor(status) {
		super(`HTTP ${status}`)
		this.status = status
	}
}

const newOutlet = (index) => ({ name: `Outlet ${index + 1}`, state: '' })

function describe(err) {
	if (err.status === 401) return 'Check the username and password, and allow legacy plaintext login methods'
	if (err.name === 'AbortError' || err.name === 'TimeoutError') return 'The power controller does not answer'
	if (err.code === 'ECONNREFUSED') return 'Connection refused. Is this the right address?'
	if (err instanceof SyntaxError) return 'The answer is not from the REST API of a power controller'
	return err.message
}
