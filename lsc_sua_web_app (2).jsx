import React, { useMemo, useRef, useState } from "react";

const SYLLABLES = {
  brano: 593,
  parole: 352,
  nonParole: 176,
};

// 👉 AGGIUNTA TRASCRIZIONE NUMERI
const EXTRA_FIELDS = {
  "Transcodifica numeri - errori": { dominio: "Calcolo", direzione: "altoPeggiore" }
};

// (mantengo solo struttura base per evitare crash)
const NORME = {
  "Campione generale": { fonte: "Base", misure: {} },
};

const DB_KEY = "lsc_sua_database_v2";

function parseNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function autoSillSec(name, scores) {
  const map = {
    "Lettura di brano - sill/sec": ["brano", "Lettura di brano - tempo"],
    "Lettura di parole - sill/sec": ["parole", "Lettura di parole - tempo"],
    "Lettura di non parole - sill/sec": ["nonParole", "Lettura di non parole - tempo"],
  };
  const pair = map[name];
  if (!pair) return null;
  const time = parseNumber(scores[pair[1]]);
  if (!time || time <= 0) return null;
  return Number((SYLLABLES[pair[0]] / time).toFixed(2));
}

function interpretaTranscodifica(value) {
  const n = parseNumber(value);
  if (n === null) return { label: "—", cls: "text-slate-500" };
  if (n <= 1) return { label: "Prestazione nella norma", cls: "text-emerald-700" };
  if (n <= 3) return { label: "Lieve difficoltà", cls: "text-amber-700" };
  return { label: "Difficoltà significativa", cls: "text-red-700" };
}

function Card({ children }) {
  return <div className="rounded-2xl border bg-white p-5 shadow-sm">{children}</div>;
}

function Input(props) {
  return <input {...props} className="w-full rounded-xl border px-3 py-2 text-sm" />;
}

export default function App() {
  const [scores, setScores] = useState({});

  const transcodifica = interpretaTranscodifica(scores["Transcodifica numeri - errori"]);

  function updateScore(name, value) {
    setScores((prev) => ({ ...prev, [name]: value }));
  }

  const sillBrano = autoSillSec("Lettura di brano - sill/sec", scores);
  const sillParole = autoSillSec("Lettura di parole - sill/sec", scores);
  const sillNonParole = autoSillSec("Lettura di non parole - sill/sec", scores);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <h1 className="text-3xl font-bold mb-6">LSC-SUA APP</h1>

      <Card>
        <h2 className="font-bold mb-4">Lettura</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <p>Brano</p>
            <Input type="number" placeholder="tempo" onChange={(e) => updateScore("Lettura di brano - tempo", e.target.value)} />
            <p>Sill/sec: {sillBrano || "-"}</p>
          </div>
          <div>
            <p>Parole</p>
            <Input type="number" placeholder="tempo" onChange={(e) => updateScore("Lettura di parole - tempo", e.target.value)} />
            <p>Sill/sec: {sillParole || "-"}</p>
          </div>
          <div>
            <p>Non parole</p>
            <Input type="number" placeholder="tempo" onChange={(e) => updateScore("Lettura di non parole - tempo", e.target.value)} />
            <p>Sill/sec: {sillNonParole || "-"}</p>
          </div>
        </div>
      </Card>

      {/* 🔥 QUI È TORNATA LA TRASCRIZIONE NUMERI */}
      <Card>
        <h2 className="font-bold mb-4">Transcodifica numeri</h2>
        <Input
          type="number"
          placeholder="Numero errori"
          value={scores["Transcodifica numeri - errori"] || ""}
          onChange={(e) => updateScore("Transcodifica numeri - errori", e.target.value)}
        />
        <p className={`mt-3 font-bold ${transcodifica.cls}`}>{transcodifica.label}</p>
        <p className="mt-1 text-xs text-slate-500">Interpretazione qualitativa non normativa: 0–1 norma, 2–3 lieve difficoltà, ≥4 difficoltà significativa.</p>
      </Card>

      <Card>
        <h2 className="font-bold mb-2">Output</h2>
        <pre className="text-sm">
{JSON.stringify(scores, null, 2)}
        </pre>
      </Card>
    </div>
  );
}
