import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkoutId, pollCheckout } from '../src/lib/checkoutStatus.ts'

test('manual success URL provides no proof of payment', () => {
    assert.equal(checkoutId(new URLSearchParams('status=success&token=quote')), null)
})
test('polling stops when webhook confirms payment', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    let checks = 0
    const results = []
    pollCheckout(async () => ++checks === 1 ? 'processing' : 'success', s => results.push(s))
    await new Promise(setImmediate)
    t.mock.timers.tick(3000)
    await new Promise(setImmediate)
    t.mock.timers.tick(30000)
    assert.deepEqual(results, ['success'])
    assert.equal(checks, 2)
})
test('timeout bounds polling and manual restart can confirm', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    let checks = 0
    const results = []
    pollCheckout(async () => { checks++; return 'processing' }, s => results.push(s))
    for (let i = 0; i < 15; i++) {
        await new Promise(setImmediate)
        t.mock.timers.tick(3000)
    }
    assert.equal(checks, 10)
    pollCheckout(async () => 'success', s => results.push(s))
    await new Promise(setImmediate)
    assert.deepEqual(results, ['timeout', 'success'])
})
