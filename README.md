# TripMate – Trip Expense Splitter

A two-page React app that records shared trip expenses and shows who owes whom.

## How to run

Needs Node.js 22.13+ (or 24+).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build
npm run typecheck
npm run lint
npm run test
```

## Money and rounding

All amounts are integer paise. Typed text is converted to paise without
floating-point maths.

**Rounding rule:** each share is rounded down to a whole paisa, then the
leftover paise are given one at a time to participants in member-list order.
So ₹100 between three people is ₹33.34 + ₹33.33 + ₹33.33.

Percentages are stored as the assignment specifies (e.g. `33.33`) and converted
to whole hundredths (`3333`) before any calculation.

## Three decisions

1. **Balances are calculated, not stored.** Redux holds only members and
   expenses. Balances are derived on each render, so they cannot get out of sync
   after adding or deleting.
2. **localStorage lives in the store setup** (`app/store.ts`). It is read once at
   start-up and written when the expenses change, so components and reducers
   know nothing about storage. Saved data is checked field by field; if anything
   is wrong, the sample data is used.
3. **The form keeps text in local state** and one pure function,
   `validateExpense`, returns either a ready expense or all the errors. Half-typed
   values never reach Redux, and the rules can be tested without React.

## Unfinished

All features in the assignment are implemented. There is no editing of expenses.

## With another day

- Give each category its own colour in the table.
- Show the total spent on the whole trip at the top.
- Show how much each person paid in total, next to their balance.
- Show who has to pay whom, and how much, so everyone is settled up.

## AI tools

I used Claude to generate the code, tests and README from the brief. I set up and ran the project on my own machine, read through every file, and practised changes to the validation, sorting and splitting logic so I can explain and modify it myself.
