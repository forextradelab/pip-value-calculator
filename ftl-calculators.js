/*! ForexTradeLab calculator formulas. Educational use only. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FTLCalculators = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var PAIRS = {
    EURUSD: { symbol: "EURUSD", name: "EUR/USD", pip: 0.0001, contract: 100000, base: "EUR", quote: "USD" },
    GBPUSD: { symbol: "GBPUSD", name: "GBP/USD", pip: 0.0001, contract: 100000, base: "GBP", quote: "USD" },
    AUDUSD: { symbol: "AUDUSD", name: "AUD/USD", pip: 0.0001, contract: 100000, base: "AUD", quote: "USD" },
    NZDUSD: { symbol: "NZDUSD", name: "NZD/USD", pip: 0.0001, contract: 100000, base: "NZD", quote: "USD" },
    USDJPY: { symbol: "USDJPY", name: "USD/JPY", pip: 0.01, contract: 100000, base: "USD", quote: "JPY" },
    USDCHF: { symbol: "USDCHF", name: "USD/CHF", pip: 0.0001, contract: 100000, base: "USD", quote: "CHF" },
    USDCAD: { symbol: "USDCAD", name: "USD/CAD", pip: 0.0001, contract: 100000, base: "USD", quote: "CAD" },
    EURGBP: { symbol: "EURGBP", name: "EUR/GBP", pip: 0.0001, contract: 100000, base: "EUR", quote: "GBP" },
    EURJPY: { symbol: "EURJPY", name: "EUR/JPY", pip: 0.01, contract: 100000, base: "EUR", quote: "JPY" },
    GBPJPY: { symbol: "GBPJPY", name: "GBP/JPY", pip: 0.01, contract: 100000, base: "GBP", quote: "JPY" },
    XAUUSD: { symbol: "XAUUSD", name: "XAU/USD (Gold)", pip: 0.01, contract: 100, base: "XAU", quote: "USD" },
    XAGUSD: { symbol: "XAGUSD", name: "XAG/USD (Silver)", pip: 0.001, contract: 5000, base: "XAG", quote: "USD" }
  };

  function pair(symbol) {
    var p = PAIRS[String(symbol || "").toUpperCase()];
    if (!p) throw new Error("Unknown symbol: " + symbol);
    return p;
  }

  function requirePositive(name, value) {
    if (!(value > 0) || !isFinite(value)) throw new Error(name + " must be a positive number");
    return value;
  }

  /** Convert a quote-currency amount into USD. */
  function quoteToUsd(p, amount, price, quoteUsd) {
    if (p.quote === "USD") return amount;
    if (p.base === "USD") {
      requirePositive("price", price);
      return amount / price;
    }
    requirePositive("quoteUsd", quoteUsd);
    return amount * quoteUsd;
  }

  function pipValueUsd(symbol, lots, price, quoteUsd) {
    var p = pair(symbol);
    requirePositive("lots", lots);
    var quoteAmount = p.pip * p.contract * lots;
    return quoteToUsd(p, quoteAmount, price, quoteUsd);
  }

  function lotSize(opts) {
    var balance = requirePositive("balance", opts.balance);
    var riskPct = requirePositive("riskPct", opts.riskPct);
    var stopPips = requirePositive("stopPips", opts.stopPips);
    var riskAmount = balance * (riskPct / 100);
    var perLot = pipValueUsd(opts.symbol, 1, opts.price, opts.quoteUsd);
    var lots = riskAmount / (stopPips * perLot);
    return {
      riskAmount: riskAmount,
      pipValuePerLot: perLot,
      lots: lots,
      units: lots * pair(opts.symbol).contract
    };
  }

  function profitLoss(opts) {
    var p = pair(opts.symbol);
    var lots = requirePositive("lots", opts.lots);
    var entry = requirePositive("entry", opts.entry);
    var exit = requirePositive("exit", opts.exit);
    var direction = opts.direction === "sell" ? "sell" : "buy";
    var diff = direction === "buy" ? exit - entry : entry - exit;
    var quotePnl = diff * lots * p.contract;
    var usd = quoteToUsd(p, quotePnl, opts.price || entry, opts.quoteUsd);
    return {
      pips: diff / p.pip,
      quotePnl: quotePnl,
      usd: usd
    };
  }

  function margin(opts) {
    var p = pair(opts.symbol);
    var lots = requirePositive("lots", opts.lots);
    var leverage = requirePositive("leverage", opts.leverage);
    var price = requirePositive("price", opts.price);
    var baseUsd;
    if (p.base === "USD") baseUsd = 1;
    else if (p.quote === "USD") baseUsd = price;
    else {
      requirePositive("baseUsd", opts.baseUsd);
      baseUsd = opts.baseUsd;
    }
    var notional = lots * p.contract * baseUsd;
    var required = notional / leverage;
    var result = { notional: notional, required: required };
    if (opts.equity > 0) {
      result.free = opts.equity - required;
      result.marginLevel = (opts.equity / required) * 100;
    }
    return result;
  }

  function swap(opts) {
    var lots = requirePositive("lots", opts.lots);
    var nights = requirePositive("nights", opts.nights);
    var rate = Number(opts.rate);
    if (!isFinite(rate)) throw new Error("rate must be a number");
    var billable = nights + (opts.triple ? 2 : 0);
    return { billableNights: billable, perNight: rate * lots, total: rate * lots * billable };
  }

  function pivots(high, low, close, open, method) {
    requirePositive("high", high);
    requirePositive("low", low);
    requirePositive("close", close);
    if (!(high >= low)) throw new Error("high must be >= low");
    method = method || "classic";
    var range = high - low;
    var pp, levels;
    if (method === "classic") {
      pp = (high + low + close) / 3;
      levels = [
        ["R3", high + 2 * (pp - low)],
        ["R2", pp + range],
        ["R1", 2 * pp - low],
        ["PP", pp],
        ["S1", 2 * pp - high],
        ["S2", pp - range],
        ["S3", low - 2 * (high - pp)]
      ];
    } else if (method === "fibonacci") {
      pp = (high + low + close) / 3;
      levels = [
        ["R3", pp + range],
        ["R2", pp + range * 0.618],
        ["R1", pp + range * 0.382],
        ["PP", pp],
        ["S1", pp - range * 0.382],
        ["S2", pp - range * 0.618],
        ["S3", pp - range]
      ];
    } else if (method === "camarilla") {
      pp = (high + low + close) / 3;
      levels = [
        ["R4", close + range * 1.1 / 2],
        ["R3", close + range * 1.1 / 4],
        ["R2", close + range * 1.1 / 6],
        ["R1", close + range * 1.1 / 12],
        ["PP", pp],
        ["S1", close - range * 1.1 / 12],
        ["S2", close - range * 1.1 / 6],
        ["S3", close - range * 1.1 / 4],
        ["S4", close - range * 1.1 / 2]
      ];
    } else if (method === "woodie") {
      pp = (high + low + 2 * close) / 4;
      levels = [
        ["R3", high + 2 * (pp - low)],
        ["R2", pp + range],
        ["R1", 2 * pp - low],
        ["PP", pp],
        ["S1", 2 * pp - high],
        ["S2", pp - range],
        ["S3", low - 2 * (high - pp)]
      ];
    } else if (method === "demark") {
      open = open > 0 ? open : (high + low) / 2;
      var x = close < open ? high + 2 * low + close : close > open ? 2 * high + low + close : high + low + 2 * close;
      pp = x / 4;
      levels = [
        ["R1", x / 2 - low],
        ["PP", pp],
        ["S1", x / 2 - high]
      ];
    } else {
      throw new Error("Unknown pivot method");
    }
    return levels.map(function (row) { return { name: row[0], value: row[1] }; });
  }

  function newsRiskLots(opts) {
    var extra = (opts.newsSpread || 0) + (opts.slippage || 0) - (opts.normalSpread || 0);
    if (extra < 0) extra = 0;
    var sized = lotSize({
      balance: opts.balance,
      riskPct: opts.riskPct,
      stopPips: opts.stopPips + extra,
      symbol: opts.symbol,
      price: opts.price,
      quoteUsd: opts.quoteUsd
    });
    sized.effectiveStopPips = opts.stopPips + extra;
    return sized;
  }

  return {
    PAIRS: PAIRS,
    pair: pair,
    pipValueUsd: pipValueUsd,
    lotSize: lotSize,
    profitLoss: profitLoss,
    margin: margin,
    swap: swap,
    pivots: pivots,
    newsRiskLots: newsRiskLots
  };
});
