import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Gauge,
  LocateFixed,
  MapPin,
  MessageSquareText,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";

export type CaptureNetwork = {
  ssid: string;
  rssi?: number;
  security?: string;
};

export type CaptureRecord = {
  id: string;
  ssid: string;
  status: "draft" | "published";
  mode: CaptureMode;
  name: string;
  area: string;
  category: string;
  wifiRating: number;
  placeRating: number;
  workFriendly: boolean;
  priceTier: string;
  note: string;
  sourceUrl: string;
  lat?: number;
  lng?: number;
  locationConfidence: "gps" | "candidate" | "missing";
  security?: string;
  rssi?: number;
  createdAt: string;
  updatedAt: string;
};

type CaptureMode = "pulse" | "guided" | "expert";

const storageKey = "sharemap.capture.records.v1";

const knownCandidates: Record<
  string,
  { name: string; area: string; category: string; lat: number; lng: number; sourceUrl: string }
> = {
  "sokasi cafe": {
    name: "Sokasi",
    area: "Four Seasons Resort Bali at Sayan",
    category: "restaurant",
    lat: -8.50012,
    lng: 115.24177,
    sourceUrl: "https://www.fourseasons.com/sayan/dining/",
  },
};

export function loadCaptureRecords(): CaptureRecord[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "[]") as CaptureRecord[];
  } catch {
    return [];
  }
}

function persistRecord(record: CaptureRecord) {
  const records = loadCaptureRecords();
  const next = [record, ...records.filter((item) => item.id !== record.id && item.ssid !== record.ssid)];
  localStorage.setItem(storageKey, JSON.stringify(next));
}

function candidateFor(network: CaptureNetwork) {
  return knownCandidates[network.ssid.trim().toLowerCase()];
}

function RatingButtons({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <fieldset className="capture-rating">
      <legend>{label}</legend>
      <div>
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            className={value === rating ? "active" : ""}
            onClick={() => onChange(rating)}
            aria-label={`${label}: ${rating} of 5`}
          >
            {rating}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function CapturePipeline({
  network,
  open,
  onClose,
  onSaved,
}: {
  network: CaptureNetwork | null;
  open: boolean;
  onClose: () => void;
  onSaved: (record: CaptureRecord) => void;
}) {
  const [mode, setMode] = React.useState<CaptureMode>("pulse");
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("");
  const [area, setArea] = React.useState("");
  const [category, setCategory] = React.useState("cafe");
  const [wifiRating, setWifiRating] = React.useState(0);
  const [placeRating, setPlaceRating] = React.useState(0);
  const [workFriendly, setWorkFriendly] = React.useState(true);
  const [priceTier, setPriceTier] = React.useState("$$");
  const [note, setNote] = React.useState("");
  const [sourceUrl, setSourceUrl] = React.useState("");
  const [lat, setLat] = React.useState<number | undefined>();
  const [lng, setLng] = React.useState<number | undefined>();
  const [locationConfidence, setLocationConfidence] = React.useState<"gps" | "candidate" | "missing">("missing");
  const [locating, setLocating] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    if (!network) return;
    const existing = loadCaptureRecords().find((item) => item.ssid === network.ssid);
    const candidate = candidateFor(network);
    setMode(existing?.mode ?? "pulse");
    setStep(0);
    setName(existing?.name ?? candidate?.name ?? network.ssid.replace(/[-_](wifi|guest)$/i, "").trim());
    setArea(existing?.area ?? candidate?.area ?? "");
    setCategory(existing?.category ?? candidate?.category ?? "cafe");
    setWifiRating(existing?.wifiRating ?? 0);
    setPlaceRating(existing?.placeRating ?? 0);
    setWorkFriendly(existing?.workFriendly ?? true);
    setPriceTier(existing?.priceTier ?? "$$");
    setNote(existing?.note ?? "");
    setSourceUrl(existing?.sourceUrl ?? candidate?.sourceUrl ?? "");
    setLat(existing?.lat ?? candidate?.lat);
    setLng(existing?.lng ?? candidate?.lng);
    setLocationConfidence(existing?.locationConfidence ?? (candidate ? "candidate" : "missing"));
    setSaved(false);
  }, [network?.ssid, open]);

  React.useEffect(() => {
    if (!open || !network || !navigator.permissions) return;
    void navigator.permissions
      .query({ name: "geolocation" })
      .then((permission) => {
        if (permission.state === "granted") locate();
      })
      .catch(() => undefined);
  }, [network?.ssid, open]);

  if (!open || !network) return null;

  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setLocationConfidence("gps");
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const makeRecord = (status: CaptureRecord["status"]): CaptureRecord => {
    const existing = loadCaptureRecords().find((item) => item.ssid === network.ssid);
    const now = new Date().toISOString();
    return {
      id: existing?.id ?? `capture-${network.ssid.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      ssid: network.ssid,
      status,
      mode,
      name: name.trim() || network.ssid,
      area: area.trim(),
      category,
      wifiRating,
      placeRating,
      workFriendly,
      priceTier,
      note: note.trim(),
      sourceUrl: sourceUrl.trim(),
      lat,
      lng,
      locationConfidence,
      security: network.security,
      rssi: network.rssi,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
  };

  const save = (status: CaptureRecord["status"]) => {
    const record = makeRecord(status);
    persistRecord(record);
    onSaved(record);
    if (status === "published") {
      setSaved(true);
    } else {
      sessionStorage.setItem(`sharemap.capture.snoozed.${network.ssid}`, "true");
      onClose();
    }
  };
  const canPublish = Boolean(name.trim() && wifiRating > 0 && (mode === "pulse" || placeRating > 0));

  return (
    <div className="capture-backdrop" role="presentation">
      <section className="capture-window" role="dialog" aria-modal="true" aria-labelledby="capture-title">
        <header className="capture-header">
          <div>
            <span className="capture-eyebrow">
              <ShieldCheck size={15} />
              Expert discovery
            </span>
            <h2 id="capture-title">{saved ? "Place added to ShareMap" : "New place detected"}</h2>
          </div>
          <button className="capture-close" onClick={onClose} aria-label="Close place capture">
            <X size={20} />
          </button>
        </header>

        {saved ? (
          <div className="capture-success">
            <div><Check size={28} /></div>
            <h3>{name} is now on your expert layer</h3>
            <p>The Wi-Fi observation, location candidate, and your ratings were saved together.</p>
            <button className="capture-primary" onClick={onClose}>
              <MapPin size={17} />
              View on map
            </button>
          </div>
        ) : (
          <>
            <div className="capture-auto">
              <span><Wifi size={16} /><strong>{network.ssid}</strong></span>
              <span><Gauge size={16} />{network.rssi ? `${network.rssi} dBm` : "signal captured"}</span>
              <span><Clock3 size={16} />now</span>
              <span className={locationConfidence === "gps" ? "verified" : ""}>
                <MapPin size={16} />
                {locationConfidence === "gps" ? "GPS captured" : locationConfidence === "candidate" ? "location candidate" : "location pending"}
              </span>
            </div>

            <nav className="capture-switcher" aria-label="Capture method">
              <button className={mode === "pulse" ? "active" : ""} onClick={() => setMode("pulse")}>
                <Sparkles size={17} />
                Quick
                <small>15 sec</small>
              </button>
              <button className={mode === "guided" ? "active" : ""} onClick={() => { setMode("guided"); setStep(0); }}>
                <MessageSquareText size={17} />
                Guided
                <small>1 min</small>
              </button>
              <button className={mode === "expert" ? "active" : ""} onClick={() => setMode("expert")}>
                <SlidersHorizontal size={17} />
                Expert
                <small>full</small>
              </button>
            </nav>

            <div className="capture-content">
              {mode === "pulse" && (
                <div className="capture-mode">
                  <label className="capture-field">
                    <span>Place</span>
                    <input value={name} onChange={(event) => setName(event.target.value)} />
                  </label>
                  <div className="capture-choice">
                    <span>Type</span>
                    <div>
                      {["cafe", "restaurant", "hotel", "wellness"].map((item) => (
                        <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>
                      ))}
                    </div>
                  </div>
                  <RatingButtons label="Wi-Fi quality" value={wifiRating} onChange={setWifiRating} />
                  <label className="capture-check">
                    <input type="checkbox" checked={workFriendly} onChange={(event) => setWorkFriendly(event.target.checked)} />
                    <span><strong>Good for laptop work</strong><small>Calls, charging, seating, and a reasonable stay</small></span>
                  </label>
                </div>
              )}

              {mode === "guided" && (
                <div className="capture-mode guided-mode">
                  <div className="guided-progress"><span style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
                  <p className="guided-count">Question {step + 1} of 3</p>
                  {step === 0 && (
                    <>
                      <h3>Is this the right place?</h3>
                      <label className="capture-field">
                        <span>Name</span>
                        <input value={name} onChange={(event) => setName(event.target.value)} />
                      </label>
                      <label className="capture-field">
                        <span>Area</span>
                        <input value={area} onChange={(event) => setArea(event.target.value)} placeholder="Neighbourhood or venue complex" />
                      </label>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <h3>How useful is the connection?</h3>
                      <RatingButtons label="Wi-Fi quality" value={wifiRating} onChange={setWifiRating} />
                      <label className="capture-check">
                        <input type="checkbox" checked={workFriendly} onChange={(event) => setWorkFriendly(event.target.checked)} />
                        <span><strong>I would work here</strong><small>Comfortable enough for at least one focused hour</small></span>
                      </label>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <h3>Would you recommend the place?</h3>
                      <RatingButtons label="Place quality" value={placeRating} onChange={setPlaceRating} />
                      <label className="capture-field">
                        <span>One useful note</span>
                        <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="What should a friend know?" />
                      </label>
                    </>
                  )}
                  <div className="guided-actions">
                    <button disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft size={17} />Back</button>
                    {step < 2 && <button onClick={() => setStep((value) => Math.min(2, value + 1))}>Next<ArrowRight size={17} /></button>}
                  </div>
                </div>
              )}

              {mode === "expert" && (
                <div className="capture-mode expert-mode">
                  <div className="capture-form-grid">
                    <label className="capture-field"><span>Place name</span><input value={name} onChange={(event) => setName(event.target.value)} /></label>
                    <label className="capture-field"><span>Area / property</span><input value={area} onChange={(event) => setArea(event.target.value)} /></label>
                    <label className="capture-field">
                      <span>Category</span>
                      <select value={category} onChange={(event) => setCategory(event.target.value)}>
                        <option value="cafe">Cafe</option>
                        <option value="restaurant">Restaurant</option>
                        <option value="hotel">Hotel</option>
                        <option value="wellness">Wellness</option>
                        <option value="coworking">Coworking</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label className="capture-field">
                      <span>Price</span>
                      <select value={priceTier} onChange={(event) => setPriceTier(event.target.value)}>
                        <option value="$">$</option><option value="$$">$$</option><option value="$$$">$$$</option><option value="$$$$">$$$$</option>
                      </select>
                    </label>
                  </div>
                  <div className="capture-ratings-row">
                    <RatingButtons label="Wi-Fi" value={wifiRating} onChange={setWifiRating} />
                    <RatingButtons label="Place" value={placeRating} onChange={setPlaceRating} />
                  </div>
                  <label className="capture-field"><span>Expert note</span><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Connection, seating, atmosphere, access, or referral context" /></label>
                  <label className="capture-field"><span>Source</span><input type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="Official website or map link" /></label>
                </div>
              )}
            </div>

            <div className="capture-location-row">
              <div>
                <MapPin size={17} />
                <span>
                  <strong>{area || "Location not named"}</strong>
                  <small>{lat && lng ? `${lat.toFixed(5)}, ${lng.toFixed(5)} · ${locationConfidence}` : "Add GPS now or keep this as a draft"}</small>
                </span>
              </div>
              <button onClick={locate} disabled={locating}>
                <LocateFixed size={17} />
                {locating ? "Locating" : "Use GPS"}
              </button>
            </div>

            <footer className="capture-footer">
              <button className="capture-later" onClick={() => save("draft")}>
                <Clock3 size={17} />
                Finish later
              </button>
              <button className="capture-primary" onClick={() => save("published")} disabled={!canPublish}>
                <Save size={17} />
                Add to my map
              </button>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}
