# @textyly/crossly-private-persistence-contracts

The TypeScript types of the Crossly patterns API and the rules that decide whether a pattern is valid, so that the service and its clients agree on both. Apache-2.0.

## Install

```bash
npm install @textyly/crossly-private-persistence-contracts
```

## Usage

```ts
import type { CrosslyDataModel, ListPatternsResponse } from '@textyly/crossly-private-persistence-contracts';
```

## Checking a pattern

```ts
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';

const validator = new DataModelValidator();
const problem = validator.validate(value);
if (problem) {
    console.log(`${problem.path} ${problem.reason}`);
}
```

`validate` takes any value and answers the first problem as `{ path, reason }`, for example the path `pattern[0].needlePath.indexesY[3]` with the reason "must be a number that is 0 or more", or `undefined` when the pattern is valid. It never throws. The rules follow the [data model specification](https://github.com/textyly/crossly.data.model). The service must still check everything it receives; a client runs this first to catch mistakes early.

A pattern travels as gzip-compressed JSON of `CrosslyDataModel`. The routes are described in the [service's repository](https://github.com/textyly/crossly.private.persistence.service).
