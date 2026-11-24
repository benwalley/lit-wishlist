# Price Input

`<price-input>` lets the user enter a single price or a min/max price range. A text button in the header switches between the two modes.

```js
import '../add-to-list/price-input.js';

html`
    <price-input
        .isRange="${this.isPriceRange}"
        .singlePrice="${this.singlePrice}"
        .minPrice="${this.minPrice}"
        .maxPrice="${this.maxPrice}"
        @price-change="${this._handlePriceChange}"
    ></price-input>
`;
```

It fires `price-change` with `{isRange, singlePrice, minPrice, maxPrice}` in `event.detail`. Prices are numbers, or `null` when empty.

The component remembers the text the user typed, so a partial value like `12.` stays in the box while they finish typing `12.50`.
