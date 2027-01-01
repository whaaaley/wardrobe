<h1 align="center">wardrobe</h1>

<p align="center">
  <a href="https://github.com/whaaaley/wardrobe/actions/workflows/check.yaml"><img src="https://github.com/whaaaley/wardrobe/actions/workflows/check.yaml/badge.svg?branch=main" alt="Check"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/MIT-blue" alt="License: MIT"></a>
</p>

**What a program can wear.**

Wardrobe is the glue for [cosplay](https://github.com/whaaaley/cosplay), a small language for front ends. Cosplay's engine says what it wants through hooks, and each folder here does it with one tool, such as a framework, a set of components or a way to call the back end.

It does for cosplay what [backstory](https://github.com/whaaaley/backstory) does for [roleplay](https://github.com/whaaaley/roleplay).

**Nothing is here yet.** The hooks are being designed first. The first glue will be for Vue and for React.

## Background

Frameworks and component libraries keep changing, and an app shouldn't have to. So a program in cosplay names no tool in its screens, and what ties it to one stands here.
When a tool changes, only its folder here follows.

## Usage

There is nothing to use yet. Get the repository together with cosplay, which it holds at one commit:

```sh
git clone --recurse-submodules https://github.com/whaaaley/wardrobe
```

## Project structure

```
cosplay/  the language and its engine, at the commit git names
scripts/  the checks
```

Each tool gets a folder of its own, with its tests inside.

## Testing instructions

```sh
scripts/check lint       # the file names
scripts/check test       # the program the glue is tried on
scripts/check decisions  # the written rules
```

## Code style

- A tool's folder holds only what that tool needs. What decides something belongs to cosplay.
- Nothing in `cosplay/` is changed here.

## Contributing

Each commit is one Conventional Commits line. Run `git config core.hooksPath .hooks` once per clone to have it checked.

## License

[MIT](LICENSE)
