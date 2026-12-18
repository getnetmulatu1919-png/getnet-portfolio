// Ethiopian (Zemen) calendar maths, shared by the home page and the Zemen Calendar app.
const Ethiopic = (() => {
  const OFFSET = 1723856;
  const MONTHS = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
  const MONTHS_AM = ['መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜን'];
  const DAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
  const mod = (a, n) => ((a % n) + n) % n;

  function gregToJdn(y, m, d) {
    const a = Math.floor((14 - m) / 12);
    const yy = y + 4800 - a;
    const mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function jdnToGreg(jdn) {
    const a = jdn + 32044;
    const b = Math.floor((4 * a + 3) / 146097);
    const c = a - Math.floor((146097 * b) / 4);
    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor((1461 * d) / 4);
    const m = Math.floor((5 * e + 2) / 153);
    return {
      year: 100 * b + d - 4800 + Math.floor(m / 10),
      month: m + 3 - 12 * Math.floor(m / 10),
      day: e - Math.floor((153 * m + 2) / 5) + 1,
    };
  }
  const ethToJdn = (y, m, d) => OFFSET + 365 + 365 * (y - 1) + Math.floor(y / 4) + 30 * m + d - 31;
  function jdnToEth(jdn) {
    const r = mod(jdn - OFFSET, 1461);
    const n = (r % 365) + 365 * Math.floor(r / 1460);
    return {
      year: 4 * Math.floor((jdn - OFFSET) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460),
      month: Math.floor(n / 30) + 1,
      day: (n % 30) + 1,
    };
  }

  const isLeap = (y) => mod(y, 4) === 3;
  const daysInMonth = (y, m) => (m < 13 ? 30 : isLeap(y) ? 6 : 5);
  const weekday = (jdn) => mod(jdn + 1, 7); // 0 = Sunday

  const fromGregorian = (y, m, d) => jdnToEth(gregToJdn(y, m, d));
  const toGregorian = (y, m, d) => jdnToGreg(ethToJdn(y, m, d));
  const today = () => {
    const t = new Date();
    return { eth: fromGregorian(t.getFullYear(), t.getMonth() + 1, t.getDate()), greg: t };
  };

  return { MONTHS, MONTHS_AM, DAYS_AM, jdnToEth, jdnToGreg, fromGregorian, toGregorian, ethToJdn, gregToJdn, daysInMonth, weekday, isLeap, today };
})();
if (typeof module !== 'undefined') module.exports = Ethiopic;
