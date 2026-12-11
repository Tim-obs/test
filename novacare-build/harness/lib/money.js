'use strict';
// Shopify money formatting (amounts in cents).

function groupDigits(intStr, sep) {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

function formatAmount(cents, kind) {
  const n = Number(cents) / 100;
  const neg = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const fixed = (dec) => abs.toFixed(dec);
  const split = (dec) => {
    const s = fixed(dec);
    const [i, f] = s.split('.');
    return [i, f];
  };
  switch (kind) {
    case 'amount_no_decimals': {
      const [i] = split(0);
      return neg + groupDigits(i, ',');
    }
    case 'amount_with_comma_separator': {
      const [i, f] = split(2);
      return neg + groupDigits(i, '.') + ',' + f;
    }
    case 'amount_no_decimals_with_comma_separator': {
      const [i] = split(0);
      return neg + groupDigits(i, '.');
    }
    case 'amount_with_apostrophe_separator': {
      const [i, f] = split(2);
      return neg + groupDigits(i, "'") + '.' + f;
    }
    case 'amount_no_decimals_with_space_separator': {
      const [i] = split(0);
      return neg + groupDigits(i, ' ');
    }
    case 'amount_with_space_separator': {
      const [i, f] = split(2);
      return neg + groupDigits(i, ' ') + ',' + f;
    }
    case 'amount_with_period_and_space_separator': {
      const [i, f] = split(2);
      return neg + groupDigits(i, ' ') + '.' + f;
    }
    case 'amount':
    default: {
      const [i, f] = split(2);
      return neg + groupDigits(i, ',') + '.' + f;
    }
  }
}

function applyFormat(cents, format) {
  return String(format).replace(/\{\{\s*(\w+)\s*\}\}/g, (m, kind) => formatAmount(cents, kind));
}

function isBlankAmount(v) {
  // LiquidJS passes the `nil` literal as a NullDrop (valueOf() -> null).
  if (v != null && typeof v === 'object' && typeof v.valueOf === 'function') v = v.valueOf();
  return v == null || v === '' || (typeof v === 'number' && Number.isNaN(v));
}

function makeMoneyFilters(getShop) {
  const fmt = () => getShop().money_format || '${{amount}}';
  const fmtCur = () => getShop().money_with_currency_format || '${{amount}} USD';
  return {
    money: (v) => (isBlankAmount(v) ? '' : applyFormat(v, fmt())),
    money_with_currency: (v) => (isBlankAmount(v) ? '' : applyFormat(v, fmtCur())),
    money_without_currency: (v) => (isBlankAmount(v) ? '' : formatAmount(v, (fmt().match(/\{\{\s*(\w+)\s*\}\}/) || [])[1] || 'amount')),
    money_without_trailing_zeros: (v) => {
      if (isBlankAmount(v)) return '';
      const s = applyFormat(v, fmt());
      return Number(v) % 100 === 0 ? s.replace(/[.,]00(?=\D*$)/, '') : s;
    },
  };
}

module.exports = { formatAmount, applyFormat, makeMoneyFilters };
