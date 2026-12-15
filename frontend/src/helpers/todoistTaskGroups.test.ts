import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest'
import {groupTasksByDueDay, sortOverdueTasks, sortTasksWithinDay} from './todoistTaskGroups'
import type {ITask} from '@/modelTypes/ITask'

vi.mock('@/i18n', () => ({
	i18n: {
		global: {
			t: (key: string) => key,
			locale: {value: 'en'},
		},
	},
}))

vi.mock('@/helpers/time/formatDate', () => ({
	formatDate: (date: Date, f: string) => {
		if (f === 'MMM D') {
			return `${date.getMonth() + 1}/${date.getDate()}`
		}
		if (f === 'MMM D, YYYY') {
			return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`
		}
		return 'weekday'
	},
}))

function taskWithDue(id: number, due: Date, extras: Partial<ITask> = {}): ITask {
	return {id, dueDate: due, ...extras} as ITask
}

describe('groupTasksByDueDay', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 7, 3, 14, 30, 0)) // Aug 3 2026 afternoon local
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('puts Todoist UTC-EOD dues on the intended calendar day', () => {
		const due = new Date(Date.UTC(2026, 7, 3, 23, 59, 0, 0)) // Aug 4 02:59 in UTC+3
		const groups = groupTasksByDueDay([taskWithDue(1, due)], {fillRange: null})

		expect(groups).toHaveLength(1)
		expect(groups[0].key).toBe('2026-08-03')
		expect(groups[0].tasks).toHaveLength(1)
	})

	it('sorts within a day by priority desc then created asc', () => {
		const due = new Date(2026, 7, 3, 12, 0, 0)
		const groups = groupTasksByDueDay([
			taskWithDue(1, due, {priority: 1, created: new Date('2026-01-01')}),
			taskWithDue(2, due, {priority: 5, created: new Date('2026-06-01')}),
			taskWithDue(3, due, {priority: 5, created: new Date('2026-02-01')}),
			taskWithDue(4, due, {priority: 3, created: new Date('2026-03-01')}),
		], {fillRange: null})

		expect(groups).toHaveLength(1)
		expect(groups[0].tasks.map(t => t.id)).toEqual([3, 2, 4, 1])
	})

	it('sorts overdue by due date, not only priority', () => {
		const groups = groupTasksByDueDay([
			taskWithDue(1, new Date(2026, 1, 26), {priority: 5}),
			taskWithDue(2, new Date(2026, 2, 2), {priority: 4}),
			taskWithDue(3, new Date(2026, 2, 8), {priority: 4}),
			taskWithDue(4, new Date(2026, 1, 10), {priority: 3}),
		], {fillRange: null})

		expect(groups).toHaveLength(1)
		expect(groups[0].key).toBe('overdue')
		expect(groups[0].tasks.map(t => t.id)).toEqual([4, 1, 2, 3])
	})

	it('respects overdueDueOrder desc', () => {
		const groups = groupTasksByDueDay([
			taskWithDue(1, new Date(2026, 1, 10), {priority: 1}),
			taskWithDue(2, new Date(2026, 2, 8), {priority: 5}),
		], {fillRange: null, overdueDueOrder: 'desc'})

		expect(groups[0].tasks.map(t => t.id)).toEqual([2, 1])
	})

	it('includes year in day labels outside the current year', () => {
		const groups = groupTasksByDueDay([
			taskWithDue(1, new Date(2027, 1, 26)),
			taskWithDue(2, new Date(2027, 2, 2)),
			taskWithDue(3, new Date(2028, 1, 10)),
		], {fillRange: null})

		expect(groups.map(g => g.key)).toEqual([
			'2027-02-26',
			'2027-03-02',
			'2028-02-10',
		])
		expect(groups[0].label).toContain('2/26/2027')
		expect(groups[2].label).toContain('2/10/2028')
	})
})

describe('sortTasksWithinDay', () => {
	it('orders priority desc, then created asc', () => {
		const sorted = sortTasksWithinDay([
			{id: 1, priority: 2, created: new Date('2026-03-01')} as ITask,
			{id: 2, priority: 4, created: new Date('2026-05-01')} as ITask,
			{id: 3, priority: 4, created: new Date('2026-01-01')} as ITask,
		])
		expect(sorted.map(t => t.id)).toEqual([3, 2, 1])
	})
})

describe('sortOverdueTasks', () => {
	it('orders by due date asc before priority', () => {
		const sorted = sortOverdueTasks([
			taskWithDue(1, new Date(2026, 1, 26), {priority: 5}),
			taskWithDue(2, new Date(2026, 2, 2), {priority: 4}),
			taskWithDue(3, new Date(2026, 1, 10), {priority: 3}),
		])
		expect(sorted.map(t => t.id)).toEqual([3, 1, 2])
	})
})
