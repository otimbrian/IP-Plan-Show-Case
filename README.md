# Infrastructure Control Centre · Branch network planner

**Brian Otim · Network engineer and Software Developer**

A warehouse needs Wi-Fi for 90 devices, a guest network for 40, an office LAN for 24 and a camera network for 10. Can they share one IPv4 /24? **Yes, with 16 addresses left over.** Adding just seven devices to the office changes the answer.

![Allocation of a 256-address block into four LANs of 128, 64, 32 and 16 addresses, leaving 16 free](assets/allocation.svg)

## Try it in a minute

Download and extract the repository, then open [page.html](page.html) in a browser. The planner runs locally without a build step. Keep [planner.js](planner.js) beside the HTML file.

1. Change **Office** to **30**. The plan still fits.
2. Change it to **31**. The planner reports a requirement of 272 addresses and hides the previous plan.
3. Select **Reset** to restore the example.

## Why one device can change the whole plan

A conventional IPv4 LAN needs a network address and a broadcast address. With 30 devices, the office needs 32 addresses. With 31 it needs 33, so the smallest valid block jumps to 64. The 16 unallocated addresses cannot cover the extra 32.

The [allocation function](planner.js) rounds each request up to the next suitable power of two.

```js
const bits = Math.ceil(Math.log2(hosts + 2))
const size = 2 ** bits
const prefix = 32 - bits
```

I use the largest blocks first. Each earlier block is a multiple of the next block's size, so every new subnet starts on a valid boundary. With an empty parent network this avoids gaps and makes the sum of block sizes an exact fit check. Sorting takes O(n log n) time and the plan uses O(n) space.

## Verify the result

With Node.js 22 or newer, run the following from the repository root.

```sh
node --test planner.test.js
```

The [tests](planner.test.js) include all 64,516 ordered pairs of demands from 1 to 254. They compare the formula against an independent lookup table and check alignment, capacity and overflow. A [GitHub Actions workflow](.github/workflows/test.yml) runs the suite on pushes and pull requests.

## How this relates to ICC

I'm building Infrastructure Control Centre to help engineers manage infrastructure across customer sites. This standalone JavaScript example explores one planning problem from that work. It uses fictional data and has no connection to the private application.

[Read the architecture notes](ARCHITECTURE.md) for the distinction between calculating a plan and committing it to a shared inventory.
