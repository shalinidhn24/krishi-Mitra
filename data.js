export const districts = [
  { code: "lucknow", hi: "लखनऊ", en: "Lucknow" },
  { code: "kanpur", hi: "कानपुर", en: "Kanpur" },
  { code: "varanasi", hi: "वाराणसी", en: "Varanasi" },
  { code: "patna", hi: "पटना", en: "Patna" },
  { code: "nagpur", hi: "नागपुर", en: "Nagpur" },
  { code: "indore", hi: "इंदौर", en: "Indore" },
  { code: "jaipur", hi: "जयपुर", en: "Jaipur" },
  { code: "bhopal", hi: "भोपाल", en: "Bhopal" },
];

// Clearly-labelled demonstration records. Real mandi data is not yet connected,
// so nothing here pretends to be a live price.
export const samplePrices = [
  { cropHi: "गेहूं", cropEn: "Wheat", marketHi: "लखनऊ मंडी", marketEn: "Lucknow Mandi", price: 2510, change: +1.2 },
  { cropHi: "धान (मोटा)", cropEn: "Paddy", marketHi: "पटना मंडी", marketEn: "Patna Mandi", price: 2185, change: -0.6 },
  { cropHi: "मक्का", cropEn: "Maize", marketHi: "इंदौर मंडी", marketEn: "Indore Mandi", price: 1975, change: +0.4 },
  { cropHi: "सरसों", cropEn: "Mustard", marketHi: "जयपुर मंडी", marketEn: "Jaipur Mandi", price: 5420, change: +2.1 },
  { cropHi: "चना", cropEn: "Chickpea", marketHi: "भोपाल मंडी", marketEn: "Bhopal Mandi", price: 4890, change: -1.3 },
  { cropHi: "गन्ना", cropEn: "Sugarcane", marketHi: "मेरठ मंडी", marketEn: "Meerut Mandi", price: 3150, change: 0.0 },
];

// Six-month wheat trend for the demonstration chart only.
export const sampleTrend = [
  { monthHi: "जुल", monthEn: "Jul", value: 2320 },
  { monthHi: "अग", monthEn: "Aug", value: 2360 },
  { monthHi: "सित", monthEn: "Sep", value: 2405 },
  { monthHi: "अक्टू", monthEn: "Oct", value: 2450 },
  { monthHi: "नव", monthEn: "Nov", value: 2480 },
  { monthHi: "दिस", monthEn: "Dec", value: 2510 },
];

/* ---------- Crop Market Prices feature (demo data) ---------- */

export const priceCrops = [
  { code: "rice", hi: "धान (चावल)", en: "Rice" },
  { code: "wheat", hi: "गेहूं", en: "Wheat" },
  { code: "maize", hi: "मक्का", en: "Maize" },
  { code: "potato", hi: "आलू", en: "Potato" },
];

// One demonstration record per district + crop combination. Base price is per
// quintal in ₹; each district gets a small deterministic offset so every
// combination feels distinct without any live data source.
const cropBase = { rice: 2185, wheat: 2510, maize: 1975, potato: 1240 };
const cropSwing = { rice: 60, wheat: 70, maize: 50, potato: 45 };
const marketSuffix = { hi: " मंडी", en: " Mandi" };

export const districtCropPrices = districts.map((district, di) => {
  const offset = ((di * 37) % 120) - 60;
  const market = { hi: district.hi + marketSuffix.hi, en: district.en + marketSuffix.en };
  const crops = Object.entries(cropBase).map(([code, base], ci) => {
    const cropOffset = ((ci * 53 + di * 17) % 90) - 45;
    const price = base + offset + cropOffset;
    const history = Array.from({ length: 6 }, (_, m) => {
      const drift = (((m * 29 + ci * 13 + di * 7) % 11) - 5) * (cropSwing[code] / 5);
      return Math.round(price + drift - cropSwing[code] * ((5 - m) / 5));
    });
    return { code, price, history };
  });
  return { district: district.code, market, updatedDaysAgo: (di % 3) + 1, crops };
});

export function getDistrictCropPrice(districtCode, cropCode) {
  const record = districtCropPrices.find((r) => r.district === districtCode);
  if (!record) return null;
  const crop = record.crops.find((c) => c.code === cropCode);
  if (!crop) return null;
  return { market: record.market, updatedDaysAgo: record.updatedDaysAgo, price: crop.price, history: crop.history };
}

/* ---------- Fuel prices (demo data) ---------- */

export const fuelTypes = [
  { code: "diesel", hi: "डीज़ल", en: "Diesel" },
  { code: "petrol", hi: "पेट्रोल", en: "Petrol" },
];

const fuelBase = { diesel: 92.4, petrol: 94.8 };

export const districtFuelPrices = districts.map((district, di) => {
  const offset = ((di * 23) % 40) / 10 - 2;
  return {
    district: district.code,
    updatedDaysAgo: di % 3,
    fuels: Object.entries(fuelBase).map(([code, base], fi) => {
      const price = Math.round((base + offset + fi * 0.3) * 100) / 100;
      const history = Array.from({ length: 6 }, (_, m) => {
        const drift = (((m * 17 + fi * 11 + di * 5) % 9) - 4) / 10;
        return Math.round((price + drift - (5 - m) * 0.15) * 100) / 100;
      });
      return { code, price, history };
    }),
  };
});

export function getDistrictFuelPrice(districtCode, fuelCode) {
  const record = districtFuelPrices.find((r) => r.district === districtCode);
  if (!record) return null;
  return record.fuels.find((f) => f.code === fuelCode) || null;
}

export const districtFuelUpdated = Object.fromEntries(
  districtFuelPrices.map((r) => [r.district, r.updatedDaysAgo])
);

/* ---------- Weather forecast (demo data) ---------- */

export const weatherConditions = {
  sunny: { hi: "तेज़ धूप", en: "Sunny" },
  partly: { hi: "हल्के बादल", en: "Partly Cloudy" },
  cloudy: { hi: "बादल छाए रहेंगे", en: "Cloudy" },
  rain: { hi: "बारिश", en: "Rain" },
  showers: { hi: "बौछारें", en: "Showers" },
};

const condCycle = ["sunny", "partly", "sunny", "cloudy", "rain", "showers", "partly"];

// Rough seasonal pattern for North India (max °C, min °C, base rain chance %).
const seasonal = [
  { max: 20, min: 7, rain: 12 },
  { max: 24, min: 10, rain: 10 },
  { max: 30, min: 15, rain: 8 },
  { max: 36, min: 20, rain: 6 },
  { max: 40, min: 25, rain: 8 },
  { max: 39, min: 27, rain: 35 },
  { max: 34, min: 26, rain: 90 },
  { max: 32, min: 25, rain: 100 },
  { max: 32, min: 24, rain: 80 },
  { max: 32, min: 20, rain: 25 },
  { max: 28, min: 13, rain: 6 },
  { max: 23, min: 9, rain: 5 },
];

// Deterministic 7-day demonstration forecast per district. Values are derived
// from the month's seasonal pattern plus a stable per-district/per-day offset.
export const districtWeather = districts.map((district, di) => {
  const month = new Date().getMonth();
  const s = seasonal[month];
  return {
    district: district.code,
    updatedDaysAgo: di % 2,
    humidity: 45 + ((di * 13) % 35),
    windKmph: 6 + ((di * 7) % 14),
    days: Array.from({ length: 7 }, (_, day) => {
      const cond = condCycle[(di * 3 + day * 2) % condCycle.length];
      return {
        condition: cond,
        tempMax: s.max + (((di * 11 + day * 17) % 5) - 2),
        tempMin: s.min + (((di * 5 + day * 3) % 4) - 1),
        rainChance:
          cond === "rain"
            ? 70 + ((di * 3 + day * 5) % 25)
            : cond === "showers"
              ? 40 + ((di * 7 + day) % 25)
              : cond === "cloudy"
                ? 25
                : 5 + ((di + day) % 10),
        rainMm:
          cond === "rain"
            ? 8 + ((di * 7 + day * 13) % 20)
            : cond === "showers"
              ? 2 + ((di + day) % 6)
              : 0,
      };
    }),
  };
});

export function getDistrictWeather(districtCode) {
  return districtWeather.find((r) => r.district === districtCode) || null;
}

/* ---------- Krishi Mitra Assistant (Hindi farming knowledge base) ---------- */
// The assistant answers from this curated Hindi knowledge base plus the app's
// demo data. It is honest: every answer says the figures are examples.

const cropCalendar = {
  rice: {
    names: { hi: "धान (चावल)", en: "Rice" },
    sowHi: "जून से जुलाई (खरीफ़ सीज़न, मॉनसून शुरू होते ही)",
    harvestHi: "अक्टूबर से नवंबर",
    soilHi: "दोमट या चिकनी मिट्टी, अच्छी पानी रोकने वाली ज़मीन",
    tipsHi: "पौवारोपण (बीजाई से 20–25 दिन बाद) से पैदावार बढ़ती है। खड़ो बरसाती पानी चाहिए।",
  },
  wheat: {
    names: { hi: "गेहूं", en: "Wheat" },
    sowHi: "नवंबर से दिसंबर (रबी सीज़न) — 15 दिसंबर से पहले बुवाई सबसे फ़ायदेमंद",
    harvestHi: "मार्च से अप्रैल",
    soilHi: "दोमट मिट्टी, ठंड के मौसम में अच्छी होती है",
    tipsHi: "बुवाई के बाद पहली सिंचाई 20–25 दिन में दें। नीम-खाद युक्त यूरिया बरसात में दें तो नुकसान कम होता है।",
  },
  maize: {
    names: { hi: "मक्का", en: "Maize" },
    sowHi: "खरीफ़: जून–जुलाई, रबी: अक्टूबर–नवंबर, ज़ायद: जनवरी–फरवरी",
    harvestHi: "बुवाई से 90–110 दिन बाद",
    soilHi: "जल निकासी वाली दोमट मिट्टी",
    tipsHi: "पौदों में 20–25 सेमी फ़ासला रखें। बुवाई के समय आधारभूत खाद ज़रूरी है।",
  },
  potato: {
    names: { hi: "आलू", en: "Potato" },
    sowHi: "अक्टूबर से नवंबर (ठंड के दिन शुरू होने पर)",
    harvestHi: "जनवरी से फरवरी (बुवाई से 90–110 दिन बाद)",
    soilHi: "हल्की बलुई दोमट मिट्टी, ढीली ज़मीन में कंद अच्छे बनते हैं",
    tipsHi: "प्रमाणित बीज कंद इस्तेमाल करें और छिलके वाले कंद से बचें। पहला पानी बुवाई के 15–20 दिन बाद।",
  },
};

const monthCropAdvice = {
  10: "अक्टूबर में आलू की बुवाई शुरू करें और मक्के की रबी बुवाई भी संभव है। गेहूं की तैयारी शुरू कर दें।",
  11: "नवंबर गेहूं और आलू दोनों की बुवाई का सबसे अच्छा महीना है। जल्दी बुवाई से पैदावार बढ़ती है।",
  12: "दिसंबर में गेहूं की बुवाई का अंतिम समय है (15 दिसंबर तक)। आलू के लिए ठंड अनुकूल है।",
  0: "जनवरी में ज़ायद मक्का बो सकते हैं। गेहूं की सिंचाई और आलू की सिंचाई ध्यान से करें।",
  1: "फरवरी में गेहूं की दूसरी सिंचाई का समय है। आलू की कटाई शुरू हो जाती है।",
  2: "मार्च में गेहूं पकने लगता है — कटाई की तैयारी करें। मंडी भाव पर नज़र रखें।",
  3: "अप्रैल में गेहूं की कटाई और मड़ाई करें। फसल को सूखी जगह पर सहेजें।",
  4: "मई में खेत की जुताई और खाद की तैयारी करें — धान के लिए बीज तैयार करें।",
  5: "जून की शुरुआत से पहले धान के लिए खेत तैयार रखें। बरसात आते ही बुवाई करें।",
  6: "जून–जुलाई में धान और खरीफ़ मक्के की बुवाई का मुख्य समय है।",
  7: "जुलाई में धान का पौवारोपण और खरीफ़ मक्के की बुवाई जारी रखें। खरपतवार पर नज़र रखें।",
  8: "अगस्त में खरीफ़ फसलों में खाद दें और कीट नियंत्रण करें। बरसात का पानी निकास करें।",
  9: "सितंबर में रबी के लिए खेत तैयार करें। धान की कटाई शुरू हो जाती है।",
};

const generalTips = {
  seedsHi:
    "बीज के लिए: हमेशा प्रमाणित (certified) बीज ही खरीदें — थैली पर लेबल और बिक्री की तारीख़ ज़रूर देखें। बीज दुकानदार से रसीद लें। पुराना या खुला बीज न लें। बुवाई से पहले बीजोपचार (seed treatment) कराना रोगों से बचाता है।",
  fertilizerHi:
    "खाद के लिए: मिट्टी जाँच (soil testing) करवाना सबसे पहला कदम है — मुफ़्त या नाममात्र शुल्क पर किसान सेवा केंद्र में हो जाती है। उसी हिसाब से यूरिया, DAP या MOP दें। ज़्यादा यूरिया से फसल गिरती और खर्चा बढ़ता है। गोबर की खाद या वर्मी-कम्पोस्ट मिट्टी की सेहत के लिए बहुत अच्छी है।",
  weatherHi:
    "मौसम की अब तक इस ऐप में असली जानकारी नहीं जुड़ी है, इसलिए कोई अंदाज़ा नहीं बताऊँगा। मौसम की ताज़ा जानकारी के लिए अपने मौसम विभाग की जानकारी या किसान सेवा केंद्र के पास देखें। बरसात से पहले खेत की जल निकासी तैयार रखें।",
  pestsHi:
    "कीट और रोग: पहचान बिना दवा न छिड़कें। छोटे-छोटे धब्बे, मुड़े पत्ते या सफ़ेद मक्खी दिखें तो नज़दीकी कृषि अधिकारी से पत्ता दिखाकर पूछें। ज़रूरत से ज़्यादा कीटनाशक खर्चा और नुकसान दोनों बढ़ाता है। सुबह या शाम को ही छिड़काव करें।",
  irrigationHi:
    "सिंचाई: फसल के हिसाब से पानी अलग-अलग चाहिए — गेहूं में 20–25 दिन के अंतराल पर, धान में खड़ा पानी, आलू में थोड़ा-थोड़ा करके। टपक सिंचाई (drip) से पानी की बचत 40–60% हो जाती है और सरकारी सब्सिडी भी मिल सकती है।",
  greetingHi:
    "नमस्ते किसान भाई! मैं कृषि मित्र सहायक हूँ — एक सरल, नियम-आधारित डेमो सहायक, असली AI नहीं। मैं बुवाई का समय, फसल चुनना, बीज, खाद, सिंचाई, कीट-रोग, मंडी भाव और ईंधन के बारे में पूछे गए सवालों के जवाब दे सकता हूँ। हिंदी या English में पूछें।",
  notRealAiHi:
    "(ध्यान दें: मैं असली AI सेवा नहीं हूँ — यह एक नियम-आधारित डेमो सहायक है। सभी आँकड़े उदाहरण हैं। बड़े फैसले से पहले किसान सेवा केंद्र से मिलें।)",
  thanksHi: "वाह! आपकी मेहनत फलेगी। और कोई सवाल हो तो बेझिझक पूछें।",
  fallbackHi:
    "यह सवाल मेरी उदाहरण जानकारी में सीधे नहीं आया। मैं इन विषयों में मदद कर सकता हूँ: बुवाई का समय, कौन सी फसल उगाएँ, बीज, खाद, सिंचाई, कीट-रोग, मंडी भाव और डीज़ल-पेट्रोल के दाम। इनमें से कोई भी सवाल हिंदी में पूछें। खेती का बड़ा फ़ैसला करने से पहले कृपया अपने किसान सेवा केंद्र या कृषि अधिकारी से भी मिलें।",
};

function districtName(code, lang = "hi") {
  const d = districts.find((item) => item.code === code);
  return d ? d[lang] : "";
}

function cropName(code, lang = "hi") {
  const c = priceCrops.find((item) => item.code === code);
  return c ? c[lang] : "";
}

function hasAny(text, words) {
  return words.some((w) => {
    // Latin-script keywords need whole-word matching so "hi" doesn't match
    // inside "which" or "rice" inside "price". Devanagari has no spaces
    // around inflections, so substring matching is correct there.
    if (/[a-z0-9]/i.test(w)) {
      const escaped = w.replace(/[^a-z0-9]/gi, " ");
      return new RegExp("\\b" + escaped.split(/\s+/).join("\\s*") + "\\b", "i").test(text);
    }
    return text.includes(w);
  });
}

function findCropInQuestion(q) {
  return Object.entries(cropCalendar).find(([code, c]) =>
    hasAny(q, [code, c.names.en.toLowerCase(), c.names.hi.split(" ")[0], c.names.hi.split("(")[0].trim()])
  );
}

// Answers a farming question in Hindi from the curated knowledge base plus the
// app's clearly-labelled demo data. context: { lang, district, crop }.
export function answerFarmingQuestion(question, context = {}) {
  const q = (question || "").toLowerCase();
  const lang = context.lang || "hi";
  const reply = [];

  if (hasAny(q, ["नमस्ते", "नमस्कार", "हैलो", "हेलो", "namaste", "hello", "hi"])) {
    return generalTips.greetingHi;
  }
  if (hasAny(q, ["धन्यवाद", "शुक्रिया", "थैंक", "thank"])) {
    return generalTips.thanksHi;
  }

  // What to sow now / which crop should I grow
  if (hasAny(q, ["कौन सी फसल", "कौन सी फ़सल", "क्या बोऊ", "क्या बोऊँ", "क्या उगाऊ", "बोनी चाहिए", "बोना चाहिए", "उगाना चाहिए", "which crop", "which crops", "what should i sow", "what should i grow", "grow now"])) {
    const month = new Date().getMonth();
    const monthName = { 0: "जनवरी", 1: "फरवरी", 2: "मार्च", 3: "अप्रैल", 4: "मई", 5: "जून", 6: "जुलाई", 7: "अगस्त", 8: "सितंबर", 9: "अक्टूबर", 10: "नवंबर", 11: "दिसंबर" }[month];
    reply.push(`अभी ${monthName} महीने में: ${monthCropAdvice[month]}`);
    reply.push("आपके ज़िले की मिट्टी और पानी के हिसाब से सबसे उपयुक्त फसल जानने के लिए मिट्टी जाँच और किसान सेवा केंद्र की सलाह ज़रूरी है। यह सामान्य सिफ़ारिश है, डेमो उदाहरण के रूप में।");
    reply.push(generalTips.notRealAiHi);
    return reply.join("\n\n");
  }

  // Sowing time for a specific crop
  if (hasAny(q, ["बुवाई", "बोने का समय", "कब बो", "बोना", "बीजाई", "sowing", "sow", "plant", "planting"])) {
    const matched = findCropInQuestion(q);
    if (matched) {
      const c = matched[1];
      return `भारत में सामान्य तौर पर ${c.names.hi} की बुवाई का समय: ${c.sowHi}।\nकटाई: ${c.harvestHi}।\nमिट्टी: ${c.soilHi}।\nसुझाव: ${c.tipsHi}\n(यह सामान्य सिफ़ारिश है — अपने ज़िले के मौसम के अनुसार किसान सेवा केंद्र से पुष्टि करें।)\n${generalTips.notRealAiHi}`;
    }
    const month = new Date().getMonth();
    return `${monthCropAdvice[month]}\n\nकिसी ख़ास फसल (धान, गेहूं, मक्का, आलू) का बुवाई समय जानना हो तो फसल का नाम लिखकर पूछें।`;
  }

  // Seeds
  if (hasAny(q, ["बीज", "बिजाई", "seed", "seeds", "beej"])) {
    return generalTips.seedsHi;
  }

  // Fertilizer
  if (hasAny(q, ["खाद", "यूरिया", "dap", "compost", "fertilizer", "urea", "खाद की"])) {
    return generalTips.fertilizerHi;
  }

  // Prices
  if (hasAny(q, ["भाव", "दाम", "कीमत", "रेट", "मंडी", "price", "prices", "rate", "mandi", "cost"])) {
    const district = context.district ? districtName(context.district, lang) : "";
    const cropCode = context.crop;
    if (district && cropCode && getDistrictCropPrice(context.district, cropCode)) {
      const rec = getDistrictCropPrice(context.district, cropCode);
      const cropLabel = cropName(cropCode, lang);
      reply.push(`${district} की ${cropLabel} का उदाहरण भाव (डेमो डेटा, असली नहीं): ₹${rec.price.toLocaleString("en-IN")} प्रति क्विंटल — मंडी: ${lang === "hi" ? rec.market.hi : rec.market.en}।`);
      reply.push("फसल बेचने से पहले 2–3 मंडियों के भाव तुलना करें और भारत सरकार की eNAM वेबसाइट पर असली भाव देखें।");
      return reply.join("\n\n");
    }
    if (district) {
      reply.push(`${district} के लिए मैं अभी उदाहरण भाव (डेमो) दिखा सकता हूँ — ऊपर 'फसल के भाव' वाले हिस्से में जिला और फसल चुनें।`);
    }
    reply.push("यहाँ दिखाए भाव केवल उदाहरण (डेमो) हैं, असली बाज़ार भाव नहीं। असली मंडी भाव eNAM (एनएएम) पोर्टल या अपनी नज़दीकी मंडी से पुष्टि करें।");
    reply.push(generalTips.notRealAiHi);
    return reply.join("\n\n");
  }

  // Fuel
  if (hasAny(q, ["डीज़ल", "डीजल", "पेट्रोल", "ईंधन", "तेल", "diesel", "petrol", "fuel", "tractor"])) {
    const district = context.district ? districtName(context.district, lang) : "";
    if (district && getDistrictFuelPrice(context.district, "diesel")) {
      const d = getDistrictFuelPrice(context.district, "diesel");
      const p = getDistrictFuelPrice(context.district, "petrol");
      reply.push(`${district} के उदाहरण दाम (डेमो डेटा): डीज़ल ₹${d.price.toFixed(2)} और पेट्रोल ₹${p.price.toFixed(2)} प्रति लीटर।`);
    }
    reply.push("पेट्रोल पंप पर मिलने वाला असली दाम रोज़ बदलता है — ईंधन वाले हिस्से में दिखाए दाम केवल उदाहरण (डेमो) हैं। खेती में डीज़ल खर्चा घटाने के लिए ट्रैक्टर की सर्विसिंग समय पर और फ़िल्टर साफ़ रखें।");
    return reply.join("\n\n");
  }

  // Weather (honest — no fabricated data)
  if (hasAny(q, ["मौसम", "बारिश", "बरसात", "धूप", "तापमान", "गर्मी", "ठंड", "weather", "rain", "rainfall", "temperature", "forecast"])) {
    return generalTips.weatherHi;
  }

  // Pests / disease
  if (hasAny(q, ["कीट", "रोग", "फंगस", "माहू", "टिड्डा", "छिड़काव", "दवा", "pest", "disease", "insect", "bug"])) {
    return generalTips.pestsHi;
  }

  // Irrigation
  if (hasAny(q, ["सिंचाई", "पानी", "नहर", "बोरवेल", "drip", "irrigation", "water"])) {
    return generalTips.irrigationHi;
  }

  // Specific crop info
  const matched = findCropInQuestion(q);
  if (matched) {
    const c = matched[1];
    return `${c.names.hi} के बारे में सामान्य जानकारी:\nबुवाई: ${c.sowHi}\nकटाई: ${c.harvestHi}\nमिट्टी: ${c.soilHi}\nसुझाव: ${c.tipsHi}\n(सामान्य सिफ़ारिश — अपने क्षेत्र के अनुसार किसान सेवा केंद्र से पुष्टि करें।)\n${generalTips.notRealAiHi}`;
  }

  return `${generalTips.fallbackHi}\n${generalTips.notRealAiHi}`;
}
