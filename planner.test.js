const test = require('node:test')
const assert = require('node:assert/strict')
const { planOutIPAssignment } = require('./planner')
const run = (...counts) => planOutIPAssignment(counts.map((numberOfHosts, i) => ({ name: String(i), numberOfHosts })))

test('branch example places the biggest LAN first', () => {
    const { allocations, free } = run(24, 90, 10, 40)
    assert.deepEqual(allocations.map(b => [b.name, b.start, b.end, b.prefix]),
        [['1', 0, 127, 25], ['3', 128, 191, 26], ['0', 192, 223, 27], ['2', 224, 239, 28]])
    assert.equal(free, 16)
})

test('network and broadcast count toward block size', () => {
    assert.deepEqual(run(30, 31).allocations.map(b => b.size), [64, 32])
})

test('exact fit', () => assert.equal(run(254).free, 0))

test('rounding can exhaust a /24 even with only 127 devices', () => {
    assert.throws(() => run(63, 63, 1), /260 addresses/)
})
test('invalid counts', () => {
    for (const n of [0, -1, 1.2, 255, NaN, '10', null]) assert.throws(() => run(n), RangeError)
})
test('missing and duplicate LANs', () => {
    assert.throws(() => run(), TypeError)
    assert.throws(() => planOutIPAssignment([{ name: 'A', numberOfHosts: 1 }, { name: ' A ', numberOfHosts: 2 }]), TypeError)
})
test('every pair of valid demands fits exactly when its minimum blocks fit', () => {
    const size = n => [4, 8, 16, 32, 64, 128, 256].find(s => s - 2 >= n)
    for (let i = 1; i <= 254; i++) for (let j = 1; j <= 254; j++) {
        const total = size(i) + size(j)
        if (total > 256) { assert.throws(() => run(i, j), RangeError); continue }
        const { allocations: [a, b], free } = run(i, j)
        assert.equal(a.end + 1, b.start)
        assert.equal(b.start % b.size, 0)
        assert.equal(free, 256 - total)
        for (const block of [a, b]) assert.equal(block.size, size(block.numberOfHosts))
    }
})
test('one extra office device pushes the example 16 addresses over capacity', () => {
    assert.equal(run(90, 40, 30, 10).free, 16)
    assert.throws(() => run(90, 40, 31, 10), /272 addresses/)
})
