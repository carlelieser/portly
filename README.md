# Portly

**Community port progress, tracked without a server.**

Portly tracks the state of community game ports: decompilations,
reimplementations, recompilations, and source ports. Anyone can see which ports
are playable, what's broken, and what changed, and anyone can report progress.
No account, company, or server sits in the middle.

**Open it:** [portlyapp.eth.limo](https://portlyapp.eth.limo), or any mirror
listed in the site's footer.

## How it works

- **Signed reports.** Each report is a Nostr event signed by its author's key,
  so nobody can forge or quietly edit it.
- **Many relays.** Reports go to several independent Nostr relays. The browser
  reads them all and works out each port's current status locally.
- **Your filter.** Trust or mute authors yourself, or subscribe to lists other
  people publish. There is no default list and no central moderator.
- **Hosted everywhere.** The app is a static build on IPFS and Arweave,
  addressed by its content hash, so anyone can pin and serve a copy.

Portly tracks progress only. Reports link to source code on an allowlist of
code hosts; Portly never hosts or links game files, ROMs, or assets.

## Quick start

Requires Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

Run the checks CI runs:

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e
```

## Documentation

| Document                             | What's in it                                               |
| ------------------------------------ | ---------------------------------------------------------- |
| [Architecture](docs/architecture.md) | Data model, identity, moderation, relays, archive, hosting |
| [Design system](docs/design.md)      | Tokens, app shell, component inventory, motion, voice      |
| [Page specs](docs/pages.md)          | Layout and states for every route                          |
| [Development](docs/development.md)   | Scripts, build settings, project layout, testing           |
| [Releasing](docs/releasing.md)       | Publishing to IPFS, Arweave, ENS, and DNSLink              |
| [Roadmap](docs/roadmap.md)           | Milestones and the decisions log                           |

## License

[MIT](LICENSE)
