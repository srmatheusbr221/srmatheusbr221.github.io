# Contributing to the site

It's a few static files, so there's not much ceremony.

## Run it

```sh
git clone https://github.com/srmatheusbr221/srmatheusbr221.github.io
cd srmatheusbr221.github.io
npx serve .
npm test
```

## Useful contributions

- Accessibility: keyboard use, contrast, screen reader wording. Real findings with the tool or device you used are the best.
- Small screens and odd browsers: a screenshot and the browser/version in the issue is perfect.
- Wording that is unclear or wrong.

## Rules

- Keep it dependency-free and build-free.
- Don't edit `js/brdocs/` by hand. Change the library in [brdocs](https://github.com/srmatheusbr221/brdocs) and run `npm run sync`.
- Mention in the PR if an AI tool helped, same as in the other repos.
