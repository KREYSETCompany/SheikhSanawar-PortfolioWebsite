import { useEffect, useState } from "react";
import { COUNTRIES } from "@/lib/countries";

const NATIVE: Record<string, string> = { "Andaman and Nicobar": "अंडमान और निकोबार", "Andhra Pradesh": "ఆంధ్ర ప్రదేశ్", "Arunachal Pradesh": "अरुणाचल प्रदेश", "Assam": "অসম", "Bihar": "बिहार", "Chandigarh": "चंडीगढ़", "Chhattisgarh": "छत्तीसगढ़", "Dadra and Nagar Haveli": "દાદરા અને નગર હવેલી", "Daman and Diu": "દમણ અને દીવ", "Delhi": "दिल्ली", "Goa": "गोंय", "Gujarat": "ગુજરાત", "Haryana": "हरियाणा", "Himachal Pradesh": "हिमाचल प्रदेश", "Jammu and Kashmir": "جموں و کشمیر", "Jharkhand": "झारखंड", "Karnataka": "ಕರ್ನಾಟಕ", "Kerala": "കേരളം", "Ladakh": "ལ་དྭགས", "Lakshadweep": "ലക്ഷദ്വീപ്", "Madhya Pradesh": "मध्य प्रदेश", "Maharashtra": "महाराष्ट्र", "Manipur": "মণিপুর", "Meghalaya": "Meghalaya", "Mizoram": "Mizoram", "Nagaland": "Nagaland", "Odisha": "ଓଡ଼ିଶା", "Puducherry": "புதுச்சேரி", "Punjab": "ਪੰਜਾਬ", "Rajasthan": "राजस्थान", "Sikkim": "सिक्किम", "Tamil Nadu": "தமிழ்நாடு", "Telangana": "తెలంగాణ", "Tripura": "ত্রিপুরা", "Uttar Pradesh": "उत्तर प्रदेश", "Uttarakhand": "उत्तराखंड", "West Bengal": "পশ্চিমবঙ্গ" };
const API = "https://countriesnow.space/api/v0.1/countries/";
const post = (path: string, body: object) => fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());

export function PlacePicker({ onChange }: { onChange: (value: string) => void }) {
  const [country, setCountry] = useState(""), [state, setState] = useState(""), [city, setCity] = useState("");
  const [states, setStates] = useState<string[]>([]), [cities, setCities] = useState<string[]>([]);
  useEffect(() => {
    setStates([]); if (!country) return;
    let live = true;
    post("states", { country }).then((r) => { if (live) setStates((r.data?.states ?? []).map((s: { name: string }) => s.name)); }).catch(() => {});
    return () => { live = false; };
  }, [country]);
  useEffect(() => {
    setCities([]); if (!state) return;
    let live = true;
    post("state/cities", { country, state }).then((r) => { if (live) setCities(r.data ?? []); }).catch(() => {});
    return () => { live = false; };
  }, [country, state]);
  const send = (c: string, s: string, t: string) => onChange([t, s, c].filter(Boolean).join(", ").slice(0, 100));
  const flag = COUNTRIES.find(([n]) => n === country)?.[1];
  const code = flag ? Array.from(flag).map((ch) => String.fromCharCode((ch.codePointAt(0) ?? 0) - 0x1f1e6 + 97)).join("") : "";
  const box = "field min-h-14 w-full px-4";
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {code && <img src={`https://flagcdn.com/${code}.svg`} alt={`Flag Of ${country}`} className="h-6 w-9 object-contain" />}
        <select aria-label="Country" required className={box} value={country} onChange={(e) => { setCountry(e.target.value); setState(""); setCity(""); send(e.target.value, "", ""); }}>
          <option value="">Select Country</option>
          {COUNTRIES.map(([n, f]) => <option key={n} value={n}>{f} {n}</option>)}
        </select>
      </div>
      {states.length > 0 && <select aria-label="State" className={box} value={state} onChange={(e) => { setState(e.target.value); setCity(""); send(country, e.target.value, ""); }}>
        <option value="">Select State</option>
        {states.map((s) => <option key={s} value={s}>{s}{country === "India" && NATIVE[s] && NATIVE[s] !== s ? ` - ${NATIVE[s]}` : ""}</option>)}
      </select>}
      {cities.length > 0 && <select aria-label="City Or District" className={box} value={city} onChange={(e) => { setCity(e.target.value); send(country, state, e.target.value); }}>
        <option value="">Select City Or District</option>
        {cities.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>}
    </div>
  );
}
