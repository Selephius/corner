// WBC commemorative belts: one-off belts made for a single historic fight (or an honour).
// Source: the "Commemorative World Championship Belts" list on English Wikipedia's
// "World Boxing Council" article. The fight itself (opponent, result, venue) is looked up
// in our own bout data by recipient and date, so it is shown only where we can confirm it.
export type SpecialBelt = {
  name: string;
  date: string; // ISO
  recipients: string[]; // as listed
  kind: "fight" | "honour";
  link?: string; // official page about this belt
};

export const SPECIAL_BELTS_SOURCE = "https://en.wikipedia.org/wiki/World_Boxing_Council";

const B = (name: string, date: string, recipients: string[], kind: SpecialBelt["kind"] = "fight", link?: string): SpecialBelt => ({
  name,
  date,
  recipients,
  kind,
  ...(link ? { link } : {}),
});

// prettier-ignore
export const SPECIAL_BELTS: SpecialBelt[] = [
  B("24K Gold", "2013-09-14", ["Floyd Mayweather Jr."]),
  B("Emerald", "2015-05-02", ["Floyd Mayweather Jr."]),
  B("Onyx", "2016-12-17", ["Joe Smith Jr."]),
  B("Huichol I", "2017-05-06", ["Canelo Álvarez"]),
  B("Money", "2017-08-26", ["Floyd Mayweather Jr."]),
  B("Huichol II", "2017-09-16", ["Gennady Golovkin"]),
  B("Chiapaneco I", "2018-05-05", ["Gennady Golovkin"]),
  B("Chiapaneco II", "2018-09-15", ["Canelo Álvarez"]),
  B("Maya I", "2019-05-04", ["Canelo Álvarez"]),
  B("Maya II", "2019-09-14", ["Tyson Fury"]),
  B("Mazahua", "2020-05-05", ["Heroes of Humanity"], "honour"),
  B("Otomi", "2020-09-25", ["Julio César Chávez", "Jorge Arce"]),
  B("Frontline Battle", "2020-11-28", ["Mike Tyson", "Roy Jones Jr."]),
  B("Health Care Hero", "2020-12-05", ["Errol Spence Jr."]),
  B("Mestizo", "2021-05-08", ["Canelo Álvarez"]),
  B("Freedom 2021", "2021-06-19", ["Jermall Charlo"]),
  B("Teotihuacan", "2021-11-06", ["Canelo Álvarez"]),
  B("Union", "2022-04-23", ["Tyson Fury"]),
  B("Celtic-Boricua", "2022-04-30", ["Katie Taylor"]),
  B("Ubuntu African Spirit", "2022-05-22", ["Ludumo Lamati"]),
  B("Guerrero Jaguar Zapoteca", "2022-09-17", ["Canelo Álvarez"]),
  B("Elizabethan", "2022-10-15", ["Claressa Shields"]),
  B("Diriyah", "2023-02-26", ["Tommy Fury"]),
  B("Puebla-Jalisco", "2023-05-06", ["Canelo Álvarez"]),
  B("Freedom 2023", "2023-06-11", ["Floyd Mayweather Jr."]),
  B("Puebla", "2023-09-30", ["Canelo Álvarez"]),
  B("Riyadh Champion", "2023-10-28", ["Tyson Fury"]),
  B("Super Bowl LVIII", "2024-02-11", ["Kansas City Chiefs"], "honour"),
  B("Tamaulipas I", "2024-05-04", ["Canelo Álvarez"]),
  B("Undisputed I", "2024-05-18", ["Oleksandr Usyk"]),
  B("Freedom 2024", "2024-06-14", ["Gary Russell Sr. (posthumous)"], "honour"),
  B("Tamaulipas II", "2024-09-14", ["Canelo Álvarez"]),
  B("Rumble in the Jungle", "2024-12-21", ["Oleksandr Usyk"]),
  B("Guerrero Azteca I", "2025-02-01", ["Isaac Cruz"]),
  B("Super Bowl LIX", "2025-02-09", ["Philadelphia Eagles"], "honour"),
  B("Undisputed II", "2025-02-22", ["Dmitry Bivol"]),
  B("Homecoming", "2025-03-22", ["Tiara Brown"]),
  B("Kun Khmer", "2025-03-31", ["Government of Cambodia"], "honour"),
  B("Xicotencatl", "2025-05-03", ["Canelo Álvarez"]),
  B("Gray in May", "2025-05-04", ["Naoya Inoue"]),
  B("Freedom 2025", "2025-06-06", ["Franchón Crews-Dezurn"]),
  B("Africa", "2025-06-13", ["Andrew Tabiti"]),
  B("Guerrero Azteca II", "2025-07-29", ["Manny Pacquiao", "Sebastian Fundora"]),
  B("Nahui Huey Altepemeh", "2025-09-13", ["Terence Crawford"]),
  B("Reynosa Tamaulipas", "2025-10-11", ["Miguel Berchelt"]),
  B("Brooklyn Brawler", "2025-10-18", ["Danny Garcia"]),
  B("Dia de Muertos", "2025-11-08", ["Vergil Ortiz Jr.", "Gabriela Sánchez"]),
  B("Super Bowl XX", "2025-11-08", ["Chicago Bears"], "honour"),
  B("Samurai", "2025-11-24", ["Takuma Inoue"]),
  B("Dėl šlovės", "2025-11-28", ["Egidijus Kavaliauskas"]),
  B("Mental Health", "2025-12-13", ["Noel Mikaelian"]),
  B("Tollan Tlatequi", "2026-05-02", ["David Benavidez"]),
  B("King of the Nile", "2026-05-23", ["Oleksandr Usyk"], "fight", "https://wbcboxing.com/en/world-boxing-council-unveils-the-king-of-the-nile-belt-for-historic-usyk-vs-verhoeven-wbc-heavyweight-world-championship/"),
  B("Freedom 2026", "2026-06-13", ["Tiara Brown"]),
  B("Independence", "2026-07-04", ["Bruce Carrington"]),
  B("Metta Humanitarian", "2026-07-24", ["Tyson Fury"]),
  B("Queen of the Celts", "2026-09-05", ["Katie Taylor"]),
  B("Tollan Topiltzin", "2026-09-12", ["Ryan Garcia"]),
];
