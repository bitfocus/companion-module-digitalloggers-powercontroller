import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { test } from 'node:test'
import { PowerController } from '../src/controller.js'
import { UpgradeScripts } from '../src/upgrades.js'

const start = async (t, answers) => {
	const requests = []
	const server = http.createServer(async (req, res) => {
		let body = ''
		for await (const chunk of req) body += chunk
		requests.push([req.method, req.url, body, req.headers['x-csrf']])
		if (req.headers.authorization !== `Basic ${btoa('admin:pw')}`) res.statusCode = 401
		res.end(JSON.stringify(answers[req.url] ?? ''))
	})
	server.listen(0, '127.0.0.1')
	await once(server, 'listening')
	const { request } = http
	t.mock.method(http, 'request', (url, ...rest) =>
		request(url.replace('127.0.0.1', `127.0.0.1:${server.address().port}`), ...rest),
	)
	const statuses = []
	const connect = (password) => {
		const device = new PowerController(
			{ host: '127.0.0.1', secure: false, username: 'admin', password, polling: 0 },
			{ onStatus: (status) => statuses.push(status), onLog: () => {}, onOutlets: () => {}, onStates: () => {} },
		)
		t.after(() => device.destroy())
		return device
	}
	t.after(() => server.close())
	return { connect, requests, statuses }
}

test('reads and switches the outlets', async (t) => {
	const { connect, requests, statuses } = await start(t, {
		'/restapi/relay/outlets/all;/physical_state/': [true, false],
		'/restapi/relay/outlets/all;/name/': ['Amp', 'Lights'],
	})
	const device = connect('pw')
	await device.poll()
	assert.deepEqual(device.outlets, [
		{ name: 'Amp', state: 'On' },
		{ name: 'Lights', state: 'Off' },
	])
	assert.equal(statuses.at(-1), 'ok')
	requests.length = 0
	await device.setOutlet(2, true)
	await device.cycleOutlet(1)
	assert.equal(device.outlets[1].state, 'On')
	assert.deepEqual(requests, [
		['PUT', '/restapi/relay/outlets/1/state/', 'value=true', 'x'],
		['POST', '/restapi/relay/outlets/0/cycle/', '', 'x'],
	])
})

test('shows a wrong password, and a device without outlets', async (t) => {
	const { connect, statuses } = await start(t, { '/restapi/relay/outlets/all;/physical_state/': [] })
	await connect('wrong').poll()
	assert.equal(statuses.at(-1), 'authentication_failure')
	const device = connect('pw')
	await device.poll()
	assert.equal(statuses.at(-1), 'connection_failure')
	assert.equal(device.outlets.length, 8)
})

test('settings are converted', () => {
	const config = { host: '10.0.0.1', interval: '1000', password: 'pw' }
	const result = UpgradeScripts[0]({ currentConfig: {} }, { config, secrets: null })
	assert.deepEqual(result.updatedConfig, { host: '10.0.0.1', interval: 1000 })
	assert.deepEqual(result.updatedSecrets, { password: 'pw' })
})
