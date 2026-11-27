# srmatheusbr221.github.io

Source of [srmatheusbr221.github.io](https://srmatheusbr221.github.io), a small static site that lists my open source projects and has a live CPF/CNPJ validator.

Plain HTML, CSS and JavaScript. No framework, no build step, no tracking.

## How the validator works

`js/brdocs/` is a copy of the [`src/`](https://github.com/srmatheusbr221/brdocs/tree/main/src) folder of the brdocs library, imported as ES modules in the browser. Typing in the field runs the same `isValidCpf` / `isValidCnpj` functions the library ships. Nothing is sent anywhere.

To update the copy after a brdocs release:

```sh
npm run sync -- ../brdocs
```

## Run it locally

ES modules don't load from `file://`, so serve the folder:

```sh
npx serve .
```

## Tests

```sh
npm test
```

They check that every file and anchor the page references exists, and that the bundled brdocs copy still validates the official alphanumeric CNPJ example.

## Contributing

Typos, accessibility problems and broken layouts on small screens are all welcome as issues or PRs. See [CONTRIBUTING.md](CONTRIBUTING.md).

## About AI assistance

The page was designed and built with an AI coding assistant (Claude Code), and then reviewed and tested. Copy and decisions are mine.

## License

MIT
