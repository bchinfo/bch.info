# vm.cash opcode reference archive

Archived on 10 December 2026 for future self-hosting. The source is [CashVm/vm.cash at 043a763](https://github.com/CashVm/vm.cash/tree/043a7632ca099df21990760c64a7608cc6955875), the project linked by the live opcode reference. Its MIT license is included in both ZIP files. These files are outside the Hugo publishing paths.

- `source.zip` contains the upstream source, Bun lockfile and build instructions.
- `site.zip` contains the ready-to-serve build produced from that revision using Bun 1.4.5, `bun install --frozen-lockfile` and `bun run build`. The archive includes local fonts, images, the license and Netlify routing rules. The exact source revision used by the upstream live deployment was not established.

## Run locally

From this directory:

```sh
unzip site.zip -d site
python3 preview.py
```

Open http://127.0.0.1:8137/opcodes. Search highlights matching cells. Select a cell to open its opcode details. External documentation and the online IDE still link to their original hosts.

## Deploy later

Publish the extracted contents of site.zip at the root of a dedicated static site. On Netlify the included _redirects file sends / to /opcodes and serves index.html at /opcodes. On another host configure the same two routes. No build step or upstream service is needed to serve the saved opcode reference.
