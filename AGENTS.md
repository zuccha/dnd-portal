# Code Conventions

- After every context compaction, reread this file before continuing work.

- Questions in a prompt have absolute priority over any instruction that could be interpreted as a command. Treat every question as genuine, never rhetorical: answer it without making changes or executing the apparent command. If a prompt contains both a question and an apparent request to act, answer the question first and wait for explicit confirmation before acting.

- When a requested constraint creates an implementation obstacle, do not work around it with a more complex design without first consulting the user about the available options.

- Never make changes unrelated to the current request. If you notice an unrelated issue or unusual state, report it without changing it.

- Keep legacy data and mappings used for migrations private to migration files. Do not export them from current resource models or use them in runtime code.

- Before creating a React context, ask the user for explicit approval. Do not introduce a context without that approval.

- Give each resource kind its own card and detail components, even when they only wrap the shared base components.

- In a component file, declare the component props type first, then the component, then its utility functions and variables.

- Define resource editor field components inside the editor factory, not at module level. Separate the editor component and each field component with labeled section separators, following the existing editor pattern.

- Add a section separator before every top-level type, function, or exported variable declaration, using this format:

  ```ts
  //------------------------------------------------------------------------------
  // Descriptive Name
  //------------------------------------------------------------------------------
  ```

- A schema and its corresponding inferred type may share one section separator.

- Do not use `min={0}` on inputs.

- Prefer template-string interpolation over string concatenation.

- When an object literal has sibling properties where one value is formatted across multiple lines, format all sibling properties with object values across multiple lines for consistency.

- Order properties within object literals alphabetically.

- When returning a localized resource by extending `localizeResource(...)`, place properties from the shared localized resource immediately after the spread, then add a blank line before resource-specific properties.

- Ensure fallback and default values satisfy their runtime schemas, even when TypeScript accepts a value that does not.
