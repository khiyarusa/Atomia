import type { ElementData } from "./index";
import type { LocalizedText } from "./index";

// z|symbol|English name|Persian name|standard atomic mass
const RAW = `
1|H|Hydrogen|هیدروژن|1.008
2|He|Helium|هلیوم|4.0026
3|Li|Lithium|لیتیوم|6.94
4|Be|Beryllium|بریلیم|9.0122
5|B|Boron|بور|10.81
6|C|Carbon|کربن|12.011
7|N|Nitrogen|نیتروژن|14.007
8|O|Oxygen|اکسیژن|15.999
9|F|Fluorine|فلوئور|18.998
10|Ne|Neon|نئون|20.18
11|Na|Sodium|سدیم|22.99
12|Mg|Magnesium|منیزیم|24.305
13|Al|Aluminium|آلومینیوم|26.982
14|Si|Silicon|سیلیسیم|28.085
15|P|Phosphorus|فسفر|30.974
16|S|Sulfur|گوگرد|32.06
17|Cl|Chlorine|کلر|35.45
18|Ar|Argon|آرگون|39.948
19|K|Potassium|پتاسیم|39.098
20|Ca|Calcium|کلسیم|40.078
21|Sc|Scandium|اسکاندیم|44.956
22|Ti|Titanium|تیتانیوم|47.867
23|V|Vanadium|وانادیوم|50.942
24|Cr|Chromium|کروم|51.996
25|Mn|Manganese|منگنز|54.938
26|Fe|Iron|آهن|55.845
27|Co|Cobalt|کبالت|58.933
28|Ni|Nickel|نیکل|58.693
29|Cu|Copper|مس|63.546
30|Zn|Zinc|روی|65.38
31|Ga|Gallium|گالیم|69.723
32|Ge|Germanium|ژرمانیوم|72.63
33|As|Arsenic|آرسنیک|74.922
34|Se|Selenium|سلنیم|78.971
35|Br|Bromine|برم|79.904
36|Kr|Krypton|کریپتون|83.798
37|Rb|Rubidium|روبیدیم|85.468
38|Sr|Strontium|استرانسیم|87.62
39|Y|Yttrium|ایتریم|88.906
40|Zr|Zirconium|زیرکونیوم|91.224
41|Nb|Niobium|نیوبیم|92.906
42|Mo|Molybdenum|مولیبدن|95.95
43|Tc|Technetium|تکنسیم|98
44|Ru|Ruthenium|روتنیم|101.07
45|Rh|Rhodium|رودیم|102.91
46|Pd|Palladium|پالادیم|106.42
47|Ag|Silver|نقره|107.87
48|Cd|Cadmium|کادمیم|112.41
49|In|Indium|ایندیم|114.82
50|Sn|Tin|قلع|118.71
51|Sb|Antimony|آنتیموان|121.76
52|Te|Tellurium|تلوریم|127.6
53|I|Iodine|ید|126.9
54|Xe|Xenon|گزنون|131.29
55|Cs|Caesium|سزیم|132.91
56|Ba|Barium|باریم|137.33
57|La|Lanthanum|لانتان|138.91
58|Ce|Cerium|سریم|140.12
59|Pr|Praseodymium|پرازئودیمیم|140.91
60|Nd|Neodymium|نئودیمیم|144.24
61|Pm|Promethium|پرومتیم|145
62|Sm|Samarium|ساماریوم|150.36
63|Eu|Europium|اروپیم|151.96
64|Gd|Gadolinium|گادولینیم|157.25
65|Tb|Terbium|تربیم|158.93
66|Dy|Dysprosium|دیسپروزیم|162.5
67|Ho|Holmium|هولمیوم|164.93
68|Er|Erbium|اربیم|167.26
69|Tm|Thulium|تولیم|168.93
70|Yb|Ytterbium|ایتربیم|173.05
71|Lu|Lutetium|لوتسیم|174.97
72|Hf|Hafnium|هافنیوم|178.49
73|Ta|Tantalum|تانتال|180.95
74|W|Tungsten|تنگستن|183.84
75|Re|Rhenium|رنیوم|186.21
76|Os|Osmium|اسمیم|190.23
77|Ir|Iridium|ایریدیم|192.22
78|Pt|Platinum|پلاتین|195.08
79|Au|Gold|طلا|196.97
80|Hg|Mercury|جیوه|200.59
81|Tl|Thallium|تالیم|204.38
82|Pb|Lead|سرب|207.2
83|Bi|Bismuth|بیسموت|208.98
84|Po|Polonium|پولونیوم|209
85|At|Astatine|آستاتین|210
86|Rn|Radon|رادون|222
87|Fr|Francium|فرانسیم|223
88|Ra|Radium|رادیم|226
89|Ac|Actinium|اکتینیم|227
90|Th|Thorium|توریم|232.04
91|Pa|Protactinium|پروتاکتینیم|231.04
92|U|Uranium|اورانیوم|238.03
93|Np|Neptunium|نپتونیم|237
94|Pu|Plutonium|پلوتونیم|244
95|Am|Americium|آمریکیم|243
96|Cm|Curium|کوریم|247
97|Bk|Berkelium|برکلیم|247
98|Cf|Californium|کالیفرنیم|251
99|Es|Einsteinium|اینشتینیم|252
100|Fm|Fermium|فرمیم|257
101|Md|Mendelevium|مندلیویم|258
102|No|Nobelium|نوبلیم|259
103|Lr|Lawrencium|لارنسیم|266
104|Rf|Rutherfordium|رادرفوردیم|267
105|Db|Dubnium|دوبنیم|268
106|Sg|Seaborgium|سیبورگیم|269
107|Bh|Bohrium|بوریوم|270
108|Hs|Hassium|هاسیوم|269
109|Mt|Meitnerium|مایتنریم|278
110|Ds|Darmstadtium|دارمشتاتیم|281
111|Rg|Roentgenium|رونتگنیم|282
112|Cn|Copernicium|کوپرنیسیم|285
113|Nh|Nihonium|نیهونیوم|286
114|Fl|Flerovium|فلروویوم|289
115|Mc|Moscovium|مسکوویوم|290
116|Lv|Livermorium|لیورموریوم|293
117|Ts|Tennessine|تنسین|294
118|Og|Oganesson|اوگانسون|294
`.trim();

interface Extra { radius: number; eneg: number | null; melt: number | null; boil: number | null; density: number | null; ox: number[]; }

const EXTRA: Record<string, Extra> = {
  H: { radius: 53, eneg: 2.2, melt: 14, boil: 20, density: 0.00009, ox: [-1, 1] },
  He: { radius: 31, eneg: null, melt: 0.95, boil: 4.2, density: 0.00018, ox: [0] },
  Li: { radius: 167, eneg: 0.98, melt: 454, boil: 1615, density: 0.53, ox: [1] },
  Be: { radius: 112, eneg: 1.57, melt: 1560, boil: 2742, density: 1.85, ox: [2] },
  B: { radius: 87, eneg: 2.04, melt: 2349, boil: 4200, density: 2.34, ox: [3] },
  C: { radius: 67, eneg: 2.55, melt: 3823, boil: 4098, density: 2.27, ox: [-4, -2, 2, 4] },
  N: { radius: 56, eneg: 3.04, melt: 63, boil: 77, density: 0.00125, ox: [-3, 3, 5] },
  O: { radius: 48, eneg: 3.44, melt: 54, boil: 90, density: 0.00143, ox: [-2] },
  F: { radius: 42, eneg: 3.98, melt: 53, boil: 85, density: 0.0017, ox: [-1] },
  Ne: { radius: 38, eneg: null, melt: 25, boil: 27, density: 0.0009, ox: [0] },
  Na: { radius: 190, eneg: 0.93, melt: 371, boil: 1156, density: 0.97, ox: [1] },
  Mg: { radius: 145, eneg: 1.31, melt: 923, boil: 1363, density: 1.74, ox: [2] },
  Al: { radius: 118, eneg: 1.61, melt: 933, boil: 2792, density: 2.7, ox: [3] },
  Si: { radius: 111, eneg: 1.9, melt: 1687, boil: 3538, density: 2.33, ox: [-4, 4] },
  P: { radius: 98, eneg: 2.19, melt: 317, boil: 553, density: 1.82, ox: [-3, 3, 5] },
  S: { radius: 88, eneg: 2.58, melt: 388, boil: 718, density: 2.07, ox: [-2, 2, 4, 6] },
  Cl: { radius: 79, eneg: 3.16, melt: 172, boil: 239, density: 0.0032, ox: [-1, 1, 5, 7] },
  Ar: { radius: 71, eneg: null, melt: 84, boil: 87, density: 0.0018, ox: [0] },
  K: { radius: 243, eneg: 0.82, melt: 336, boil: 1032, density: 0.86, ox: [1] },
  Ca: { radius: 194, eneg: 1.0, melt: 1115, boil: 1757, density: 1.55, ox: [2] },
  Sc: { radius: 184, eneg: 1.36, melt: 1814, boil: 3109, density: 2.99, ox: [3] },
  Ti: { radius: 176, eneg: 1.54, melt: 1941, boil: 3560, density: 4.51, ox: [4] },
  V: { radius: 171, eneg: 1.63, melt: 2183, boil: 3680, density: 6.0, ox: [2, 3, 4, 5] },
  Cr: { radius: 166, eneg: 1.66, melt: 2180, boil: 2944, density: 7.19, ox: [2, 3, 6] },
  Mn: { radius: 161, eneg: 1.55, melt: 1519, boil: 2334, density: 7.21, ox: [2, 4, 7] },
  Fe: { radius: 156, eneg: 1.83, melt: 1811, boil: 3134, density: 7.87, ox: [2, 3] },
  Co: { radius: 152, eneg: 1.88, melt: 1768, boil: 3200, density: 8.9, ox: [2, 3] },
  Ni: { radius: 149, eneg: 1.91, melt: 1728, boil: 3186, density: 8.9, ox: [2, 3] },
  Cu: { radius: 145, eneg: 1.9, melt: 1358, boil: 2835, density: 8.96, ox: [1, 2] },
  Zn: { radius: 142, eneg: 1.65, melt: 693, boil: 1180, density: 7.14, ox: [2] },
  Ga: { radius: 136, eneg: 1.81, melt: 303, boil: 2477, density: 5.91, ox: [3] },
  Ge: { radius: 125, eneg: 2.01, melt: 1211, boil: 3106, density: 5.32, ox: [-4, 2, 4] },
  As: { radius: 114, eneg: 2.18, melt: 1090, boil: 887, density: 5.73, ox: [-3, 3, 5] },
  Se: { radius: 103, eneg: 2.55, melt: 494, boil: 958, density: 4.81, ox: [-2, 2, 4, 6] },
  Br: { radius: 94, eneg: 2.96, melt: 266, boil: 332, density: 3.1, ox: [-1, 1, 5] },
  Kr: { radius: 88, eneg: 3.0, melt: 116, boil: 120, density: 0.0037, ox: [0, 2] },
  Rb: { radius: 265, eneg: 0.82, melt: 312, boil: 961, density: 1.53, ox: [1] },
  Sr: { radius: 219, eneg: 0.95, melt: 1050, boil: 1655, density: 2.64, ox: [2] },
  Y: { radius: 212, eneg: 1.22, melt: 1799, boil: 3609, density: 4.47, ox: [3] },
  Zr: { radius: 206, eneg: 1.33, melt: 2128, boil: 4682, density: 6.51, ox: [4] },
  Nb: { radius: 198, eneg: 1.6, melt: 2750, boil: 5017, density: 8.57, ox: [5] },
  Mo: { radius: 190, eneg: 2.16, melt: 2896, boil: 4912, density: 10.28, ox: [4, 6] },
  Tc: { radius: 183, eneg: 1.9, melt: 2430, boil: 4538, density: 11.0, ox: [4, 7] },
  Ru: { radius: 178, eneg: 2.2, melt: 2607, boil: 4423, density: 12.45, ox: [3, 4] },
  Rh: { radius: 173, eneg: 2.28, melt: 2237, boil: 3968, density: 12.41, ox: [3] },
  Pd: { radius: 169, eneg: 2.2, melt: 1828, boil: 3236, density: 12.02, ox: [2, 4] },
  Ag: { radius: 165, eneg: 1.93, melt: 1235, boil: 2435, density: 10.49, ox: [1] },
  Cd: { radius: 161, eneg: 1.69, melt: 594, boil: 1040, density: 8.65, ox: [2] },
  In: { radius: 156, eneg: 1.78, melt: 430, boil: 2345, density: 7.31, ox: [3] },
  Sn: { radius: 145, eneg: 1.96, melt: 505, boil: 2875, density: 7.31, ox: [2, 4] },
  Sb: { radius: 133, eneg: 2.05, melt: 904, boil: 1860, density: 6.7, ox: [-3, 3, 5] },
  Te: { radius: 123, eneg: 2.1, melt: 723, boil: 1261, density: 6.24, ox: [-2, 4, 6] },
  I: { radius: 115, eneg: 2.66, melt: 387, boil: 457, density: 4.93, ox: [-1, 1, 5, 7] },
  Xe: { radius: 108, eneg: 2.6, melt: 161, boil: 165, density: 0.0059, ox: [0, 2, 4, 6] },
  Cs: { radius: 298, eneg: 0.79, melt: 302, boil: 944, density: 1.93, ox: [1] },
  Ba: { radius: 253, eneg: 0.89, melt: 1000, boil: 2170, density: 3.51, ox: [2] },
  La: { radius: 226, eneg: 1.1, melt: 1193, boil: 3737, density: 6.16, ox: [3] },
  Ce: { radius: 210, eneg: 1.12, melt: 1068, boil: 3716, density: 6.77, ox: [3, 4] },
  Pr: { radius: 247, eneg: 1.13, melt: 1208, boil: 3403, density: 6.77, ox: [3] },
  Nd: { radius: 206, eneg: 1.14, melt: 1297, boil: 3347, density: 7.01, ox: [3] },
  Pm: { radius: 205, eneg: 1.13, melt: 1315, boil: 3273, density: 7.26, ox: [3] },
  Sm: { radius: 238, eneg: 1.17, melt: 1345, boil: 2173, density: 7.52, ox: [2, 3] },
  Eu: { radius: 231, eneg: 1.2, melt: 1099, boil: 1802, density: 5.24, ox: [2, 3] },
  Gd: { radius: 233, eneg: 1.2, melt: 1585, boil: 3546, density: 7.9, ox: [3] },
  Tb: { radius: 225, eneg: 1.1, melt: 1629, boil: 3503, density: 8.23, ox: [3] },
  Dy: { radius: 228, eneg: 1.22, melt: 1680, boil: 2840, density: 8.54, ox: [3] },
  Ho: { radius: 226, eneg: 1.23, melt: 1734, boil: 2993, density: 8.79, ox: [3] },
  Er: { radius: 226, eneg: 1.24, melt: 1802, boil: 3141, density: 9.07, ox: [3] },
  Tm: { radius: 222, eneg: 1.25, melt: 1818, boil: 2223, density: 9.32, ox: [3] },
  Yb: { radius: 222, eneg: 1.1, melt: 1097, boil: 1469, density: 6.9, ox: [2, 3] },
  Lu: { radius: 217, eneg: 1.27, melt: 1925, boil: 3675, density: 9.84, ox: [3] },
  Hf: { radius: 208, eneg: 1.3, melt: 2506, boil: 4876, density: 13.31, ox: [4] },
  Ta: { radius: 200, eneg: 1.5, melt: 3290, boil: 5731, density: 16.69, ox: [5] },
  W: { radius: 193, eneg: 2.36, melt: 3695, boil: 5828, density: 19.25, ox: [4, 6] },
  Re: { radius: 188, eneg: 1.9, melt: 3459, boil: 5869, density: 21.02, ox: [4, 7] },
  Os: { radius: 185, eneg: 2.2, melt: 3306, boil: 5285, density: 22.59, ox: [4, 8] },
  Ir: { radius: 180, eneg: 2.2, melt: 2719, boil: 4701, density: 22.56, ox: [3, 4] },
  Pt: { radius: 177, eneg: 2.28, melt: 2041, boil: 4098, density: 21.45, ox: [2, 4] },
  Au: { radius: 174, eneg: 2.54, melt: 1337, boil: 3129, density: 19.3, ox: [1, 3] },
  Hg: { radius: 171, eneg: 2.0, melt: 234, boil: 630, density: 13.53, ox: [1, 2] },
  Tl: { radius: 156, eneg: 1.62, melt: 577, boil: 1746, density: 11.85, ox: [1, 3] },
  Pb: { radius: 154, eneg: 2.33, melt: 601, boil: 2022, density: 11.34, ox: [2, 4] },
  Bi: { radius: 143, eneg: 2.02, melt: 544, boil: 1837, density: 9.78, ox: [3, 5] },
  Po: { radius: 135, eneg: 2.0, melt: 527, boil: 1235, density: 9.2, ox: [-2, 2, 4] },
  At: { radius: 127, eneg: 2.2, melt: 575, boil: 610, density: 7.0, ox: [-1, 1] },
  Rn: { radius: 120, eneg: 2.2, melt: 202, boil: 211, density: 0.0097, ox: [0, 2] },
  Fr: { radius: 348, eneg: 0.7, melt: 300, boil: 950, density: 1.87, ox: [1] },
  Ra: { radius: 283, eneg: 0.9, melt: 973, boil: 2010, density: 5.5, ox: [2] },
  Ac: { radius: 260, eneg: 1.1, melt: 1323, boil: 3471, density: 10.07, ox: [3] },
  Th: { radius: 237, eneg: 1.3, melt: 2115, boil: 5061, density: 11.72, ox: [4] },
  Pa: { radius: 243, eneg: 1.5, melt: 1841, boil: 4300, density: 15.37, ox: [4, 5] },
  U: { radius: 240, eneg: 1.38, melt: 1405, boil: 4404, density: 18.95, ox: [4, 6] },
  Np: { radius: 221, eneg: 1.36, melt: 917, boil: 4273, density: 20.45, ox: [5, 6] },
  Pu: { radius: 243, eneg: 1.28, melt: 913, boil: 3501, density: 19.84, ox: [4, 6] },
  Am: { radius: 244, eneg: 1.3, melt: 1449, boil: 2880, density: 13.69, ox: [3] },
  Cm: { radius: 245, eneg: 1.3, melt: 1613, boil: 3383, density: 13.51, ox: [3] },
  Bk: { radius: 244, eneg: 1.3, melt: 1259, boil: 2900, density: 14.79, ox: [3] },
  Cf: { radius: 245, eneg: 1.3, melt: 1173, boil: 1743, density: 15.1, ox: [3] },
  Es: { radius: 245, eneg: 1.3, melt: 1133, boil: null, density: 8.84, ox: [3] },
  Fm: { radius: 245, eneg: 1.3, melt: 1800, boil: null, density: null, ox: [3] },
  Md: { radius: 246, eneg: 1.3, melt: 1100, boil: null, density: null, ox: [2, 3] },
  No: { radius: 246, eneg: 1.3, melt: 1100, boil: null, density: null, ox: [2, 3] },
  Lr: { radius: 246, eneg: 1.3, melt: 1900, boil: null, density: null, ox: [3] },
  Rf: { radius: 240, eneg: null, melt: 2400, boil: 5800, density: 23.2, ox: [4] },
  Db: { radius: 230, eneg: null, melt: null, boil: null, density: 29.3, ox: [5] },
  Sg: { radius: 230, eneg: null, melt: null, boil: null, density: 35.0, ox: [6] },
  Bh: { radius: 230, eneg: null, melt: null, boil: null, density: 37.1, ox: [7] },
  Hs: { radius: 230, eneg: null, melt: null, boil: null, density: 40.7, ox: [8] },
  Mt: { radius: 230, eneg: null, melt: null, boil: null, density: 37.4, ox: [3] },
  Ds: { radius: 230, eneg: null, melt: null, boil: null, density: 34.8, ox: [4] },
  Rg: { radius: 230, eneg: null, melt: null, boil: null, density: 28.7, ox: [3] },
  Cn: { radius: 230, eneg: null, melt: 283, boil: 340, density: 14.0, ox: [2] },
  Nh: { radius: 230, eneg: null, melt: 700, boil: 1430, density: 16.0, ox: [1, 3] },
  Fl: { radius: 230, eneg: null, melt: 200, boil: 380, density: 14.0, ox: [2, 4] },
  Mc: { radius: 230, eneg: null, melt: 700, boil: 1400, density: 13.5, ox: [1, 3] },
  Lv: { radius: 230, eneg: null, melt: 709, boil: 1085, density: 12.9, ox: [2, 4] },
  Ts: { radius: 230, eneg: null, melt: 723, boil: 883, density: 7.2, ox: [-1, 1, 3, 5] },
  Og: { radius: 230, eneg: null, melt: 325, boil: 450, density: 5.0, ox: [0] }
};

const CPK: Record<string, string> = { H: "#ffffff", He: "#d9ffff", Li: "#cc80ff", Be: "#c2ff00", B: "#ffb5b5", C: "#909090", N: "#3050f8", O: "#ff0d0d", F: "#90e050", Ne: "#b3e3f5", Na: "#ab5cf2", Mg: "#8aff00", Al: "#bfa6a6", Si: "#f0c8a0", P: "#ff8000", S: "#ffff30", Cl: "#1ff01f", Ar: "#80d1e3", K: "#8f40d4", Ca: "#3dff00", Ti: "#bfc2c7", Cr: "#8a99c7", Mn: "#9c7ac7", Fe: "#e06633", Co: "#f090a0", Ni: "#50d050", Cu: "#c88033", Zn: "#7d80b0", Br: "#a62929", Ag: "#c0c0c0", I: "#940094", Xe: "#429eb0", Ba: "#00c900", W: "#2194d6", Pt: "#d0d0e0", Au: "#ffd123", Hg: "#b8b8d0", Pb: "#575961", U: "#008fff" };

const CATEGORY_COLOR: Record<string, string> = {
  "alkali-metal": "#f472b6", "alkaline-earth": "#fb923c", "transition-metal": "#60a5fa",
  "post-transition-metal": "#94a3b8", metalloid: "#2dd4bf", nonmetal: "#4ade80",
  halogen: "#facc15", "noble-gas": "#a78bfa", lanthanide: "#c084fc", actinide: "#f87171", unknown: "#64748b"
};

const HALOGENS = new Set(["F", "Cl", "Br", "I", "At", "Ts"]);
const NOBLE = new Set(["He", "Ne", "Ar", "Kr", "Xe", "Rn", "Og"]);
const METALLOIDS = new Set(["B", "Si", "Ge", "As", "Sb", "Te", "Po"]);
const NONMETALS = new Set(["H", "C", "N", "O", "P", "S", "Se"]);
const ANCIENTS = new Set(["C", "S", "Fe", "Cu", "Ag", "Sn", "Au", "Hg", "Pb", "As", "Sb", "Bi", "Zn"]);

function periodOf(z: number): number {
  if (z <= 2) return 1;
  if (z <= 10) return 2;
  if (z <= 18) return 3;
  if (z <= 36) return 4;
  if (z <= 54) return 5;
  if (z <= 86) return 6;
  return 7;
}

function groupOf(z: number, period: number): number | null {
  if (z === 1) return 1;
  if (z === 2) return 18;
  if (z >= 57 && z <= 71) return null;
  if (z >= 89 && z <= 103) return null;
  if (period === 2) return z <= 4 ? z - 2 : z + 8;
  if (period === 3) return z <= 12 ? z - 10 : z;
  if (period === 4) return z - 18;
  if (period === 5) return z - 36;
  if (period === 6) return z <= 56 ? z - 54 : z - 68;
  return z <= 88 ? z - 86 : z - 100;
}

function blockOf(z: number, group: number | null): "s" | "p" | "d" | "f" {
  if ((z >= 57 && z <= 71) || (z >= 89 && z <= 103)) return "f";
  if (z === 2) return "s";
  if (group !== null && group <= 2) return "s";
  if (group !== null && group >= 13) return "p";
  return "d";
}

function categoryOf(z: number, symbol: string, group: number | null): string {
  if (NOBLE.has(symbol)) return "noble-gas";
  if (HALOGENS.has(symbol)) return "halogen";
  if (z >= 57 && z <= 71) return "lanthanide";
  if (z >= 89 && z <= 103) return "actinide";
  if (METALLOIDS.has(symbol)) return "metalloid";
  if (NONMETALS.has(symbol)) return "nonmetal";
  if (group === 1) return "alkali-metal";
  if (group === 2) return "alkaline-earth";
  if (group !== null && group >= 3 && group <= 12) return "transition-metal";
  if (z >= 104) return "transition-metal";
  return "post-transition-metal";
}

const ORBITALS: Array<[number, string, number]> = [
  [1, "s", 2], [2, "s", 2], [2, "p", 6], [3, "s", 2], [3, "p", 6],
  [4, "s", 2], [3, "d", 10], [4, "p", 6], [5, "s", 2], [4, "d", 10],
  [5, "p", 6], [6, "s", 2], [4, "f", 14], [5, "d", 10], [6, "p", 6],
  [7, "s", 2], [5, "f", 14], [6, "d", 10], [7, "p", 6]
];

export function electronShells(z: number): number[] {
  let remaining = z;
  const shells = new Map<number, number>();
  for (const [n, , capacity] of ORBITALS) {
    if (remaining <= 0) break;
    const placed = Math.min(capacity, remaining);
    shells.set(n, (shells.get(n) ?? 0) + placed);
    remaining -= placed;
  }
  return [...shells.entries()].sort((a, b) => a[0] - b[0]).map((entry) => entry[1]).filter((count) => count > 0);
}

const FUN_FACTS: Record<string, [string, string]> = {
  H: ["The lightest element — about 75% of the visible universe is hydrogen.", "سبک‌ترین عنصر — حدود ۷۵٪ جهان قابل مشاهده از هیدروژن است."],
  He: ["Helium makes your voice squeaky and never freezes at room pressure.", "هلیوم صدا را زیر و بم می‌کند و در فشار معمولی هرگز یخ نمی‌زند."],
  C: ["Carbon forms the backbone of every known living thing.", "کربن ستون فقرات همه موجودات زنده شناخته‌شده است."],
  N: ["Nitrogen makes up about 78% of the air you breathe.", "نیتروژن حدود ۷۸٪ هوایی است که نفس می‌کشی."],
  O: ["Oxygen is the element your cells use to turn food into energy.", "اکسیژن عنصری است که سلول‌ها با آن غذا را به انرژی تبدیل می‌کنند."],
  Na: ["Sodium and chlorine together make ordinary table salt.", "سدیم و کلر کنار هم نمک خوراکی می‌سازند."],
  Cl: ["Chlorine keeps pools clean — but only when handled safely.", "کلر استخرها را تمیز نگه می‌دارد — اما فقط با استفاده ایمن."],
  Fe: ["Iron in your blood helps carry oxygen, and Earth's core is mostly iron.", "آهن خون به حمل اکسیژن کمک می‌کند و هسته زمین بیشتر از آهن است."],
  Au: ["Gold is so soft and stable that ancient jewelry still shines.", "طلا آن‌قدر نرم و پایدار است که جواهرات باستانی هنوز می‌درخشند."],
  U: ["Uranium is a dense, radioactive metal used in nuclear fuel.", "اورانیوم فلزی سنگین و رادیواکتیو است که در سوخت هسته‌ای استفاده می‌شود."],
  Ne: ["Neon lights glow orange-red when electricity passes through the gas.", "چراغ‌های نئون با عبور برق از گاز، نارنجی‌مایل‌به‌قرمز می‌درخشند."],
  Li: ["Lithium powers rechargeable batteries in phones and cars.", "لیتیوم باتری‌های قابل شارژ گوشی‌ها و خودروها را نیرو می‌دهد."],
  F: ["Fluorine is so reactive it bonds with almost everything.", "فلوئور آن‌قدر واکنش‌گر است که تقریباً با همه چیز پیوند می‌شود."],
  Si: ["Silicon is the heart of computer chips and ordinary sand.", "سیلیسیم قلب تراشه‌های رایانه و ماسه معمولی است."],
  Hg: ["Mercury is the only metal that is liquid at room temperature.", "جیوه تنها فلزی است که در دمای اتاق مایع است."],
  Al: ["Aluminium is light and strong — that is why airplanes use it.", "آلومینیوم سبک و محکم است — برای همین هواپیماها از آن استفاده می‌کنند."],
  K: ["Potassium is important for nerve signals and is found in bananas.", "پتاسیم برای پیام‌های عصبی مهم است و در موز یافت می‌شود."],
  Ca: ["Calcium gives bones and teeth their strength.", "کلسیم استحکام استخوان‌ها و دندان‌ها را می‌دهد."],
  Mg: ["Magnesium burns with a bright white light.", "منیزیم با نور سفید درخشان می‌سوزد."],
  Ti: ["Titanium is as strong as steel but much lighter.", "تیتانیوم به استحکام فولاد است اما بسیار سبک‌تر."],
  Cu: ["Copper is one of the best everyday conductors of electricity.", "مس یکی از بهترین رساناهای روزمره برق است."],
  Ag: ["Silver has the highest electrical conductivity of any element.", "نقره بیشترین رسانایی الکتریکی میان عناصر را دارد."],
  Pb: ["Lead is dense and blocks radiation, so it is used in shields.", "سرب سنگین است و پرتوها را مسدود می‌کند، پس در حفاظ‌ها استفاده می‌شود."],
  Zn: ["Zinc helps protect steel from rusting.", "روی به محافظت فولاد از زنگ‌زدگی کمک می‌کند."],
  I: ["Your thyroid gland needs a tiny amount of iodine.", "غده تیروئید تو به مقدار کمی ید نیاز دارد."],
  P: ["Phosphorus glows in the dark in one of its forms.", "فسفر در یکی از شکل‌هایش در تاریکی می‌درخشد."],
  S: ["Sulfur smells of rotten eggs in its hydrogen compound.", "گوگرد در ترکیب هیدروژنی‌اش بوی تخم‌مرغ فاسد می‌دهد."]
};

function localize(en: string, fa: string): LocalizedText { return { en, fa }; }

function decodeExtra(element: string, z: number): Extra {
  const extra = EXTRA[element];
  if (extra) return extra;
  return { radius: 0, eneg: null, melt: null, boil: null, density: null, ox: z > 100 ? [0] : [0] };
}

function parseRow(line: string): ElementData {
  const [zText, symbol, en, fa, massText] = line.split("|");
  const z = Number.parseInt(zText, 10);
  const period = periodOf(z);
  const group = groupOf(z, period);
  const category = categoryOf(z, symbol, group);
  const extra = decodeExtra(symbol, z);
  const fact = FUN_FACTS[symbol];
  const discovery = ANCIENTS.has(symbol)
    ? localize("Known since ancient times", "از دوران باستان شناخته شده بود")
    : z >= 104
      ? localize("Synthesized in a particle accelerator", "در شتاب‌دهنده ذرات ساخته شد")
      : localize("Identified by chemists in the 18th–20th century", "در قرن ۱۸ تا ۲۰ توسط شیمیدان‌ها شناسایی شد");
  return {
    z, symbol, name: { en, fa }, mass: Number.parseFloat(massText), category,
    color: CPK[symbol] ?? CATEGORY_COLOR[category] ?? "#64748b",
    group, period, block: blockOf(z, group),
    radius: extra.radius, electronegativity: extra.eneg, melting: extra.melt,
    boiling: extra.boil, density: extra.density, shells: electronShells(z),
    oxidationStates: extra.ox, discovery,
    funFact: fact ? localize(fact[0], fact[1]) : localize(
      `${en} is element ${z}, a ${category.replace(/-/g, " ")} in period ${period}.`,
      `${fa} عنصر شماره ${z}، از دسته ${category} در تناوب ${period} است.`
    )
  };
}

export const elements: ElementData[] = RAW.split("\n").map(parseRow);

export function elementBySymbol(symbol: string): ElementData | undefined {
  return elements.find((element) => element.symbol === symbol);
}

export function elementByZ(z: number): ElementData | undefined {
  return elements.find((element) => element.z === z);
}

export const categoryLabels: Record<string, LocalizedText> = {
  "alkali-metal": localize("Alkali metals", "فلزهای قلیایی"),
  "alkaline-earth": localize("Alkaline earth metals", "فلزهای قلیایی خاکی"),
  "transition-metal": localize("Transition metals", "فلزهای واسطه"),
  "post-transition-metal": localize("Post-transition metals", "فلزهای پس از واسطه"),
  metalloid: localize("Metalloids", "شبه‌فلزها"),
  nonmetal: localize("Nonmetals", "نافلزها"),
  halogen: localize("Halogens", "هالوژن‌ها"),
  "noble-gas": localize("Noble gases", "گازهای نجیب"),
  lanthanide: localize("Lanthanides", "لانتانیدها"),
  actinide: localize("Actinides", "اکتینیدها"),
  unknown: localize("Unknown properties", "خواص نامعلوم")
};
