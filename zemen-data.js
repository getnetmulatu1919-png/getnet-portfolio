// Events engine for the Zemen Calendar: public holidays, fasting seasons and monthly saints' days.
const ZemenData = (() => {
  const E = Ethiopic;
  const julianToJdn = (y, m, d) => {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083;
  };
  const cache = {};
  // Ethiopian Orthodox Easter (Fasika) uses the Julian computus.
  function easter(year) {
    if (cache[year]) return cache[year];
    const a = year % 4, b = year % 7, c = year % 19, d = (19 * c + 15) % 30;
    const e = (2 * a + 4 * b - d + 34) % 7, x = d + e + 114;
    return (cache[year] = julianToJdn(year, Math.floor(x / 31), (x % 31) + 1));
  }

  const H = (en, am, pub = true) => ({ type: 'holiday', en, am, pub });
  const FIXED = {
    '1-1': H('Enkutatash (Ethiopian New Year)', 'እንቁጣጣሽ'),
    '1-17': H('Meskel (Finding of the True Cross)', 'መስቀል'),
    '4-29': H('Genna (Ethiopian Christmas)', 'ገና'),
    '5-11': H('Timket (Epiphany)', 'ጥምቀት'),
    '6-23': H('Adwa Victory Day', 'የዓድዋ ድል በዓል'),
    '8-27': H("Patriots' Victory Day", 'የአርበኞች ድል ቀን'),
    '9-20': H('Downfall of the Derg', 'ደርግ የወደቀበት ቀን'),
    '11-5': H('Feast of Saints Peter and Paul', 'የቅዱስ ጴጥሮስ እና ጳውሎስ በዓል', false),
    '12-13': H('Buhe (Debre Tabor, Transfiguration)', 'ደብረ ታቦር (ቡሄ)', false),
    '12-16': H('Assumption of Saint Mary', 'የማርያም ፍልሰታ በዓል', false),
  };
  const SAINTS = {
    3: ['Saint Raphael', 'ቅዱስ ሩፋኤል'], 5: ['Abune Gebre Menfes Kidus', 'አቡነ ገብረ መንፈስ ቅዱስ'],
    7: ['Holy Trinity (Selassie)', 'ቅድስት ሥላሴ'], 12: ['Archangel Michael', 'ቅዱስ ሚካኤል'],
    16: ['Saint Kirkos', 'ቅዱስ ቂርቆስ'], 19: ['Archangel Gabriel', 'ቅዱስ ገብርኤል'],
    21: ['Saint Mary (Kidist Mariam)', 'ቅድስት ድንግል ማርያም'], 23: ['Saint George', 'ቅዱስ ጊዮርጊስ'],
    24: ['Abune Tekle Haymanot', 'አቡነ ተክለ ሃይማኖት'], 27: ['Medhane Alem (Savior of the World)', 'መድኃኔ ዓለም'],
    29: ['Monthly feast of the Nativity of Christ', 'የክርስቶስ ልደት ወርሐዊ በዓል'],
  };

  function eventsFor(jdn) {
    const eth = E.jdnToEth(jdn), greg = E.jdnToGreg(jdn), wd = E.weekday(jdn), ev = [];
    const easterJ = easter(greg.year);
    const fixed = FIXED[`${eth.month}-${eth.day}`];
    if (fixed) ev.push(fixed);
    if (greg.month === 5 && greg.day === 1) ev.push(H('International Labour Day', 'የሠራተኞች ቀን'));
    if (jdn === easterJ - 7) ev.push(H('Hosanna (Palm Sunday)', 'ሆሳዕና', false));
    if (jdn === easterJ - 2) ev.push(H('Siklet (Good Friday)', 'ስቅለት'));
    if (jdn === easterJ) ev.push(H('Fasika (Ethiopian Easter)', 'ትንሣኤ (ፋሲካ)'));

    const F = (en, am, major = true) => ev.push({ type: 'fast', en, am, major });
    const holyDays = ev.some((e) => /Genna|Timket|Fasika/.test(e.en));
    if (jdn >= easterJ - 55 && jdn < easterJ) {
      const n = jdn - (easterJ - 55) + 1;
      F(`Abiy Tsome, the Great Lent (day ${n} of 55)`, `ዓቢይ ጾም (ቀን ${n} ከ55)`);
    }
    if ((eth.month === 3 && eth.day >= 15) || (eth.month === 4 && eth.day <= 28)) F("Tsome Nebiyat, the Prophets' Fast", 'ጾመ ነቢያት');
    if (eth.month === 12 && eth.day <= 15) F('Filseta, the Fast of Saint Mary', 'ጾመ ፍልሰታ');
    if (jdn >= easterJ + 50 && jdn <= E.ethToJdn(greg.year - 8, 11, 4)) F("Tsome Hawaryat, the Apostles' Fast", 'ጾመ ሐዋርያት');
    if ((eth.month === 4 && eth.day === 28) || (eth.month === 5 && eth.day === 10)) F('Tsome Gehad (eve of a great feast)', 'ጾመ ገሃድ');
    if ((wd === 3 || wd === 5) && !holyDays && !(jdn >= easterJ && jdn <= easterJ + 49) && !ev.some((e) => e.type === 'fast')) {
      F('Wednesday and Friday fast (Tsome Dihnet)', 'ጾመ ድኅነት (ረቡዕ እና ዓርብ)', false);
    }
    if (eth.month <= 12 && SAINTS[eth.day]) ev.push({ type: 'saint', en: SAINTS[eth.day][0], am: SAINTS[eth.day][1] });
    const order = { holiday: 0, fast: 1, saint: 2 };
    return ev.sort((a, b) => order[a.type] - order[b.type]);
  }

  function nextHoliday(jdn) {
    for (let i = 1; i < 400; i++) {
      const h = eventsFor(jdn + i).find((e) => e.type === 'holiday' && e.pub);
      if (h) return { ev: h, days: i, jdn: jdn + i };
    }
    return null;
  }
  return { eventsFor, nextHoliday, easter };
})();
if (typeof module !== 'undefined') module.exports = ZemenData;
