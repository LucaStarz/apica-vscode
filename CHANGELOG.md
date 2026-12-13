# Changelog

All notable changes to `apica-vscode` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.10.0]

Targets the language server of `apica-compiler` 0.13.0 (`apic lsp`).

### Added

- Highlighting of Doxygen comments (`/** … */`, `/*! … */`, `///`, `//!` and `///<`): their
  commands (`@param`, `\return`…), the names of the parameters and the code.
- Enter continues a documentation comment, and completes `/**` into a block.
- Grammar: `do … while`, the `static` members of a structure, `APICA::Easing` and
  `APICA::ParticleConfig`.

## [0.9.0]

Targets the language server of `apica-compiler` 0.12.0 (`apic lsp`).

### Added

- Grammar: `foreach (const item in collection)`, ranges (`0..10`) and the `??` operator.

## [0.8.0]

Targets the language server of `apica-compiler` 0.11.0 (`apic lsp`).

### Added

- Grammar: the builtin enumerations `APICA::TextAlign` and `APICA::BlendMode`.
- Grammar: the builtin structure `APICA::MoveResult`.
- Grammar: `switch`, `case` and `default`; a line ending a `case …:` or `default:` indents
  the next one.

## [0.7.0]

Targets the language server of `apica-compiler` 0.10.0 (`apic lsp`).

### Added

- Grammar: the `builtin<…>` types (`spritesheet`, `font`, `shader`, `sound`, `file`,
  `color` and `canvas`).
- Grammar: the builtin enumerations `APICA::MouseButton`, `APICA::FileMode`,
  `APICA::GamepadButton` and `APICA::GamepadAxis`, with `APICA::Key` and
  `APICA::HourFormat`.
- Grammar: the builtin constants `APICA::PI`, `APICA::TAU`, `APICA::DEFAULT_FONT` and
  the colours (`APICA::WHITE`, `BLACK`, `TRANSPARENT`, `GRAY`, `LIGHT_GRAY`,
  `DARK_GRAY`, `RED`, `GREEN`, `BLUE`, `YELLOW`, `CYAN`, `MAGENTA`, `ORANGE`, `PURPLE`,
  `PINK`, `BROWN`).

## [0.6.0]

Targets the language server of `apica-compiler` 0.8.1 (`apic lsp`): structures
(0.8.0) and their semantic highlighting (0.8.1).

### Added

- Grammar: `struct`, `public`, `private`, `constructor` and `this` keywords, with the
  same scope as `var`, `func` or `export`, and the `struct<…>` type.
- Grammar: the name of a `struct` declaration is highlighted as a type.
- Grammar: `APICA::HourFormat` (builtin enumeration) and `APICA::AppInfo` (builtin
  structure).

## [0.5.1]

### Fixed

- The language server no longer exits right after starting: the client added
  `--stdio` to the `apic` command, which `apic` rejected (`Invalid option`), and
  VS Code gave up after five attempts (`write EPIPE`).

## [0.5.0]

Targets the language server of `apica-compiler` 0.5.0 (`apic lsp`), which adds
function values, lambdas, enumerations and imports.

### Added

- Grammar: `lambda`, `enum`, `import` and `export` keywords, and the `function<…>`
  and `enum<…>` types.
- Grammar: the name of an `enum` declaration is highlighted as a type, and the alias
  of an import entry (`"src/maths/utils.apc" as MathUtils`) as a namespace.
- Grammar: `APICA::Key`, the builtin enumeration of keyboard keys.

## [0.4.0]

First tracked release. It targets the language server of `apica-compiler` 0.4.0
(`apic lsp`).

### Added

- `Apica: Show Language Server Output` command to open the server log.
- Status bar item showing whether the language server is starting, running or
  stopped; clicking it opens the server log.
- Support for unsaved (`untitled:`) Apica documents.
- `apic` is also searched in `~/.cargo/bin`, `~/.local/bin`, `/usr/local/bin` and
  `/opt/homebrew/bin`, which VS Code launched from a desktop often leaves out of
  its `PATH`.
- `apica.server.path` expands `~` and `${workspaceFolder}` and resolves relative
  paths against the workspace.
- A notification offers to open the settings or the `apic` download page when the
  executable cannot be found, and to show the logs when the server fails to start.
- Semantic highlighting is enabled by default for Apica files.
- Grammar: characters, booleans and `null`, types, `APICA::` package calls and
  function calls get their own scopes.
- Editor configuration: `<` / `>` brackets, surrounding pairs (including `` ` ``)
  and auto-indentation on `{` / `}`.
- `repository`, `bugs` and `homepage` fields in `package.json`.
- README and changelog.

### Changed

- Start, stop and restart of the language server are serialized, so several
  configuration changes in a row never start two servers.
- Quotes no longer auto-close inside strings (and `'` inside comments).

### Removed

- The `**/*.apc` file watcher, which the server does not use.
- The `makefile`; use `npx @vscode/vsce package` instead.

### Fixed

- `apica.trace.server` now traces the LSP traffic: the client id did not match the
  setting prefix, so the setting was ignored.
- The extension no longer fails to activate when `apic` is missing.

[Unreleased]: https://github.com/LucaStarz/apica-vscode/compare/v0.10.0...HEAD
[0.10.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.10.0
[0.9.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.9.0
[0.8.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.8.0
[0.7.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.7.0
[0.6.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.6.0
[0.5.1]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.5.1
[0.5.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.5.0
[0.4.0]: https://github.com/LucaStarz/apica-vscode/releases/tag/v0.4.0
