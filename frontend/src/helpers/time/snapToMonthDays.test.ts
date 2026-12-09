import {describe, it, expect} from 'vitest'
import {snapToMonthDays} from './snapToMonthDays'

describe('snapToMonthDays', () => {
	it('advances Dec 9 to Dec 10 when days are [10]', () => {
		const dec9 = new Date(2026, 11, 9, 12, 0)
		const next = snapToMonthDays(dec9, [10])!
		expect(next.getMonth()).toBe(11)
		expect(next.getDate()).toBe(10)
		expect(next.getHours()).toBe(12)
	})

	it('keeps Dec 10 when days are [10]', () => {
		const dec10 = new Date(2026, 11, 10, 9, 30)
		expect(snapToMonthDays(dec10, [10])).toEqual(dec10)
	})

	it('advances Dec 11 to Jan 10 when days are [10]', () => {
		const dec11 = new Date(2026, 11, 11, 8, 0)
		const next = snapToMonthDays(dec11, [10])!
		expect(next.getFullYear()).toBe(2027)
		expect(next.getMonth()).toBe(0)
		expect(next.getDate()).toBe(10)
	})

	it('skips 31 in February and lands on March 31', () => {
		const feb15 = new Date(2026, 1, 15, 8, 0)
		const next = snapToMonthDays(feb15, [31])!
		expect(next.getMonth()).toBe(2)
		expect(next.getDate()).toBe(31)
	})

	it('returns nullish input unchanged', () => {
		expect(snapToMonthDays(null, [10])).toBeNull()
		expect(snapToMonthDays(undefined, [10])).toBeNull()
	})

	it('returns date unchanged when days are empty', () => {
		const dec9 = new Date(2026, 11, 9, 12, 0)
		expect(snapToMonthDays(dec9, [])).toEqual(dec9)
	})
})
