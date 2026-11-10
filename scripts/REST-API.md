# Maintaining the REST reference

The REST page hosts Swagger UI locally and renders a reviewed OpenAPI snapshot.
The live API docs are not embedded because their specification includes staff,
experimental, and processing-service operations.

Run `npm run sync:rest-api` to refresh the snapshot from the deployed Swagger
configuration. Review the resulting diff, then run `npm run build`. The build uses
the checked-in snapshot and does not need the API server to be available.

`sync-rest-api.mjs` selects methods and paths explicitly. New routes cannot become
public here simply by being added upstream. The script removes source examples
and metadata, copies only referenced components, and fails on missing operations,
unexpected external references, restricted tags, and literal record IDs. Do not
commit the unfiltered source specification or fetched configuration.

For a previously downloaded source, use:

```sh
npm run sync:rest-api -- --source /tmp/preimage-swagger-init.js
```

The existing GraphQL reference stays at `/public-api/` to preserve published URLs
and heading links. `/public-api/overview/` is the shared entry point;
`/public-api/rest/` is the Swagger reference. The downloadable spec is generated
at `/public-api/rest/openapi.json` from the same snapshot.
