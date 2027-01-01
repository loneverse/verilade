// Published charges for a standard import container, by the day it stays. Each band is [from day, rate per day].
// Rates change, so every port names its source and date.
const PORTS = {
  any: { name: 'Any port, my own numbers' },
  jebelali: { name: 'Jebel Ali, UAE', currency: 'AED', free: 10,
    bands: { 20: [[11, 82], [16, 153]], 40: [[11, 164], [16, 306]] },
    source: ['DP World tariff, November 2023, as listed by Dodocket', 'https://dodocket.com/blog/demurrage-software-counts-one-clock-ports-have-two'] },
  rotterdam: { name: 'Rotterdam, Netherlands', currency: 'EUR', free: 4,
    bands: { 20: [[5, 85], [9, 130], [14, 190]], 40: [[5, 110], [9, 210], [14, 250]] },
    source: ['Maersk demurrage for Dutch ports, August 2026', 'https://www.maersk.com/local-information/europe/netherlands/import'] },
  felixstowe: { name: 'Felixstowe, UK', currency: 'GBP', free: 5,
    bands: { 20: [[6, 33], [11, 65], [15, 76]], 40: [[6, 51], [11, 97], [15, 113]] },
    source: ['Maersk demurrage, August 2026', 'https://www.maersk.com/local-information/europe/united-kingdom/import'] },
  losangeles: { name: 'Los Angeles, USA', currency: 'USD', free: 4,
    bands: { 20: [[5, 39.97], [9, 79.94], [14, 119.91]], 40: [[5, 79.94], [9, 159.88], [14, 239.82]] },
    source: ['TraPac terminal schedule, July 2026', 'https://www.trapac.com/wp-content/uploads/2026/06/Trapac-Schedule_Rev-13_Effective-07_15_2026.pdf'] },
  durban: { name: 'Durban, South Africa', currency: 'ZAR', free: 5,
    bands: { 20: [[6, 2698], [7, 4391]], 40: [[6, 5396], [7, 8773]] },
    source: ['Durban Gateway Terminal notice, October 2026', 'https://www.maersk.com/~/media_sc9/maersk/News/Rate%20announcements/Files/2026/dgt-storage-charge-update.pdf'] },
  dar: { name: 'Dar es Salaam, Tanzania', currency: 'USD', free: 5,
    bands: { 20: [[6, 20], [16, 40]], 40: [[6, 40], [16, 80]] },
    source: ['Tanzania Ports Authority tariff, January 2026', 'https://www.ports.go.tz/images/tariffs/TPA_DEEPSEA_TARIFF_BOOK.pdf'] },
  mombasa: { name: 'Mombasa, Kenya', currency: 'USD', free: 5,
    bands: { 20: [[6, 30], [22, 50]], 40: [[6, 60], [22, 100]] },
    source: ['port tariff as reported by DHL, August 2026', 'https://www.dhl.com/discover/en-ke/logistics-advice/import-export-advice/how-to-avoid-demurrage-charges-when-importing-goods-into-ke'] },
};

const CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'AUD', 'BRL', 'CAD', 'CNY', 'EGP', 'GHS', 'INR', 'JPY', 'KES', 'MXN', 'NGN', 'SAR', 'SGD', 'TRY', 'TZS', 'ZAR'];

const showMoney = (amount, currency) => new Intl.NumberFormat('en', {
  style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: 0, maximumFractionDigits: 0,
}).format(amount);

// Picks a starting port from the browser's time zone. Nothing is sent anywhere.
const nearestPort = (zone) => {
  if (/^Europe\/(London|Dublin|Belfast|Jersey|Guernsey|Isle_of_Man)$/.test(zone)) return 'felixstowe';
  if (/^Europe\//.test(zone)) return 'rotterdam';
  if (/^Asia\/(Dubai|Muscat|Qatar|Bahrain|Riyadh|Kuwait)$/.test(zone)) return 'jebelali';
  if (/^(US\/|America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Boise|Indiana|Kentucky|Anchorage))/.test(zone)) return 'losangeles';
  if (/^Africa\/(Johannesburg|Maputo|Harare|Gaborone|Lusaka|Maseru|Mbabane|Windhoek)$/.test(zone)) return 'durban';
  if (/^Africa\/(Dar_es_Salaam|Bujumbura)$/.test(zone)) return 'dar';
  if (/^Africa\/(Nairobi|Kampala|Kigali|Juba|Addis_Ababa)$/.test(zone)) return 'mombasa';
  return 'any';
};

if (typeof module !== 'undefined') module.exports = { PORTS, nearestPort, showMoney };
