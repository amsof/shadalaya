# Changesets

Versions are independent per package. From the repo root:

```sh
npm run changeset
npm run version-packages
npm run release
```

`release` builds every package, then publishes the ones Changesets marked. Each package is `access: public` under the `@shadalaya` npm org.
