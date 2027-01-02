import { Ajv2020 } from "ajv/dist/2020.js"
import { expect, it } from "vitest"
import { fixtures } from "./fixtures.js"
import { buildSchema } from "./json-schema.js"

it("schema/v1.json matches the spec", async () => {
  // After changing src/spec.ts, run `npx vitest run json-schema -u` to rewrite it.
  await expect(`${JSON.stringify(buildSchema(), null, 2)}\n`).toMatchFileSnapshot("schema/v1.json")
})

it.each(fixtures)("accepts %s", (_, fixture) => {
  const validate = new Ajv2020({ strict: false }).compile(buildSchema())
  validate(fixture)
  expect(validate.errors).toBeNull()
})
