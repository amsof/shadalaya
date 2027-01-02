import { expect, expectTypeOf, it } from "vitest"
import { defineMention, type MentionValue } from "./src/mention.js"

type Person = { id: string; name: string }
const search = async (_query: string, _signal: AbortSignal): Promise<Person[]> => []

it("infers the item of an inline search", () => {
  const people = defineMention({
    kind: "user",
    trigger: "@",
    items: async ({ query, signal }) => search(query, signal),
    toMention: (person) => ({ id: person.id, label: person.name }),
    renderItem: (person) => person.name,
  })
  expectTypeOf(people.toMention).parameter(0).toEqualTypeOf<Person>()
  expect(people.toMention({ id: "1", name: "Ada" })).toEqual({ id: "1", label: "Ada" })
})

it("needs toMention only when items have no id and label", () => {
  const tags = defineMention({
    kind: "tag",
    trigger: "#",
    items: [{ id: "1", label: "safety", uses: 3 }],
    renderItem: (tag) => tag.uses,
  })
  expect(tags.toMention({ id: "1", label: "safety", uses: 3 })).toEqual({ id: "1", label: "safety" })

  const found = defineMention({
    kind: "tag",
    trigger: "#",
    items: async ({ query }) => [{ id: query, label: query, uses: 3 }],
    renderItem: ({ uses }) => uses.toFixed(),
  })
  expectTypeOf(found.toMention).parameter(0).toEqualTypeOf<{ id: string; label: string; uses: number }>()

  // @ts-expect-error A person has no label.
  defineMention({ kind: "user", trigger: "@", items: ({ query, signal }) => search(query, signal) })

  const created = defineMention({ kind: "tag", trigger: "#", items: [] as MentionValue[] })
  expectTypeOf(created.toMention).returns.toEqualTypeOf<MentionValue>()
})
