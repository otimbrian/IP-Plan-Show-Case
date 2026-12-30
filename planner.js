
// One empty /24 per branch. Each LAN needs a network and broadcast address.
function planOutIPAssignment(requests) {
    if (!Array.isArray(requests) || !requests.length) throw new TypeError('Add at least one LAN.')

    // console.log(requests)

    const names = new Set()

    const blocks = requests.map(({ name, numberOfHosts }) => {
        // if the name is empty.
        // Throw error.
        if (typeof name !== 'string' || !name.trim() || names.has(name.trim()))
            throw new TypeError('Give each LAN a unique name.')

        // Add the name to the names set.
        names.add(name.trim())

        // If the host is not a number or is greater than the maximum allowed (254) 
        // Throw errow.
        if (!Number.isInteger(numberOfHosts) || numberOfHosts < 1 || numberOfHosts > 254)
            throw new RangeError('Enter a whole number from 1 to 254 for each LAN.')

        // Calculate the number of bits required.
        // Required IP adress (Total Hosts) = Number of Hosts + 2 (Broadcast and Network addresses.)
        // Number of Hosts = 2 ** Number of Host bits.
        // Therefore, number of Host bits = log2(Total Hosts)
        const bits = Math.ceil(Math.log2(numberOfHosts + 2))

        // We return the name, number of hosts, the exact size required, 
        // and prefix determined by removing the number of host bits
        return { name: name.trim(), numberOfHosts, size: 2 ** bits, prefix: 32 - bits }
    })

    // All earlier blocks are multiples of the next block, so each start is aligned.
    blocks.sort((a, b) => b.size - a.size)

    // The used IP starts from 0.
    let used = 0

    const allocations = blocks.map(
        function (block) {
            const start = used

            // The used IPs span the Size
            used += block.size

            // Ends on size - 1, size is the beginning of the next block.
            return { ...block, start, end: used - 1 }
        }
    )


    // If the required total used is greater than 256, throw an error. 
    if (used > 256) throw new RangeError('These LANs need ' + used +
        ' addresses. Only 256 fit in a /24. Reduce demand or choose a larger parent network.')

    return { allocations, free: 256 - used }
}

if (typeof module !== 'undefined') module.exports = { planOutIPAssignment }