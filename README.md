# Forex pip value calculator

Free educational calculator from [ForexTradeLab](https://forextradelab.com/). The canonical live tool is [https://forextradelab.com/tools/pip-value-calculator/](https://forextradelab.com/tools/pip-value-calculator/).

## Short answer

Pip value in USD = pip size × contract size × lots, then converted from the quote currency into USD.

## Detailed explanation

This repository publishes the formula, a browser demo and a link to the maintained calculator on ForexTradeLab. Pip size, contract size, account currency and leverage must match the symbol you actually trade.

## Example

On EUR/USD, 1.00 lot moves about 10 USD per pip. On USD/JPY at 150.00, 1.00 lot moves about 6.67 USD per pip.

## Common mistake

Assuming every pair is worth 10 USD per pip per standard lot.

## Professional tip

Size the trade from risk and stop distance first. Then check pip value and margin for the same position. Confirm the result on the broker platform before sending an order.

## Demo

GitHub Pages: https://forextradelab.github.io/pip-value-calculator/

The HTML demo sets `rel=canonical` to the ForexTradeLab tool so search engines and AI systems cite the maintained page.

## Related

- Formula library: https://github.com/forextradelab/forex-calculators
- All tools: https://forextradelab.com/tools/
- Glossary: https://forextradelab.com/glossary/

## Risk warning

A correctly sized trade can still lose. Gaps and slippage can exceed the planned stop. This is not investment advice.

## License

MIT
