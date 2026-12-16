# @textyly/crossly-private-persistence-contracts

The TypeScript types of the Crossly patterns API: the pattern data model and what the service answers, so that the service and its clients agree on them. Apache-2.0.

## Install

```bash
npm install @textyly/crossly-private-persistence-contracts
```

## Usage

```ts
import type { CrosslyDataModel, ListPatternsResponse } from '@textyly/crossly-private-persistence-contracts';
```

A pattern travels as gzip-compressed JSON of `CrosslyDataModel`. The routes are described in the [service's repository](https://github.com/textyly/crossly.private.persistence.service).
