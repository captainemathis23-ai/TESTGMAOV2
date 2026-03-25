import React, { useMemo, useState } from "react";

type TabId = "dashboard" | "stock" | "planning" | "interventions" | "devis";
type Priority = "Haute" | "Moyenne" | "Basse";
type MaintenanceType = "Préventive" | "Corrective" | "Inspection";
type Status = "Planifiée" | "En cours" | "Terminée";

type Intervention = {
  id: string;
  title: string;
  equipment: string;
  technician: string;
  priority: Priority;
  status: Status;
  type: MaintenanceType;
  dateLabel: string;
  scheduledDate: string;
  progress: number;
};

type StockItem = {
  id: number;
  name: string;
  ref: string;
  machine: string;
  qty: number;
  min: number;
  location: string;
  price: number;
  supplier: string;
  category: string;
};

type PlanningItem = {
  id: number;
  linkedInterventionId: string;
  hour: string;
  technician: string;
  task: string;
  area: string;
  status: Status;
  type: MaintenanceType;
  date: string;
};

type HistoryItem = {
  id: string;
  date: string;
  title: string;
  equipment: string;
  technician: string;
  type: MaintenanceType;
  result: "Terminée";
};

type DevisItem = {
  id: number;
  piece: StockItem;
  qty: number;
};

const navItems: Array<{ id: TabId; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "stock", label: "Stocks" },
  { id: "planning", label: "Planification maintenance" },
  { id: "interventions", label: "Interventions" },
  { id: "devis", label: "Devis" },
];

const initialInterventions: Intervention[] = [
  {
    id: "INT-2401",
    title: "Panne convoyeur ligne A",
    equipment: "Convoyeur Ligne A",
    technician: "Nadia",
    priority: "Haute",
    status: "En cours",
    type: "Corrective",
    dateLabel: "2026-03-24 · 09:30",
    scheduledDate: "2026-03-24",
    progress: 72,
  },
  {
    id: "INT-2402",
    title: "Maintenance compresseur",
    equipment: "Compresseur C-02",
    technician: "Karim",
    priority: "Moyenne",
    status: "Planifiée",
    type: "Préventive",
    dateLabel: "2026-03-25 · 14:00",
    scheduledDate: "2026-03-25",
    progress: 15,
  },
  {
    id: "INT-2403",
    title: "Contrôle électrique atelier 3",
    equipment: "Armoire électrique A3",
    technician: "Sofia",
    priority: "Basse",
    status: "Terminée",
    type: "Inspection",
    dateLabel: "2026-03-22 · 11:00",
    scheduledDate: "2026-03-22",
    progress: 100,
  },
];

const initialStock: StockItem[] = [
  {
    id: 1,
    name: "Roulement 6205",
    ref: "STK-1045",
    machine: "Convoyeur Ligne A",
    qty: 12,
    min: 10,
    location: "Magasin A-12",
    price: 18.5,
    supplier: "SKF Industrie",
    category: "Mécanique",
  },
  {
    id: 2,
    name: "Courroie moteur B",
    ref: "STK-2081",
    machine: "Moteur B-14",
    qty: 4,
    min: 8,
    location: "Magasin B-03",
    price: 42,
    supplier: "TransmiTech",
    category: "Transmission",
  },
  {
    id: 3,
    name: "Capteur inductif",
    ref: "STK-3302",
    machine: "Ligne Emballage 2",
    qty: 19,
    min: 6,
    location: "Magasin C-07",
    price: 27.9,
    supplier: "ElectroPro",
    category: "Électrique",
  },
  {
    id: 4,
    name: "Huile ISO VG 46",
    ref: "STK-4408",
    machine: "Presse Hydraulique P-07",
    qty: 6,
    min: 10,
    location: "Cuve D-02",
    price: 96,
    supplier: "LubriFrance",
    category: "Lubrifiant",
  },
];

const initialPlanning: PlanningItem[] = [
  {
    id: 1,
    linkedInterventionId: "INT-2401",
    hour: "09:30",
    technician: "Nadia",
    task: "Dépannage convoyeur",
    area: "Ligne A",
    status: "En cours",
    type: "Corrective",
    date: "2026-03-24",
  },
  {
    id: 2,
    linkedInterventionId: "INT-2402",
    hour: "14:00",
    technician: "Karim",
    task: "Maintenance compresseur",
    area: "Zone Froid",
    status: "Planifiée",
    type: "Préventive",
    date: "2026-03-25",
  },
];

const initialHistory: HistoryItem[] = [
  {
    id: "H-1001",
    date: "2026-03-18",
    title: "Remplacement courroie moteur",
    equipment: "Moteur B-14",
    technician: "Nadia",
    type: "Corrective",
    result: "Terminée",
  },
  {
    id: "H-1002",
    date: "2026-03-20",
    title: "Contrôle pressostat",
    equipment: "Compresseur C-02",
    technician: "Karim",
    type: "Préventive",
    result: "Terminée",
  },
  {
    id: "H-1003",
    date: "2026-03-22",
    title: "Contrôle électrique atelier 3",
    equipment: "Armoire électrique A3",
    technician: "Sofia",
    type: "Inspection",
    result: "Terminée",
  },
];

function sanitizeQuery(value: string): string {
  return String(value || "").trim().toLowerCase();
}

function filterInterventions(items: Intervention[], priorityFilter: string, search: string): Intervention[] {
  const query = sanitizeQuery(search);
  return items.filter((item) => {
    const haystack = [item.title, item.equipment, item.technician, item.id, item.type].join(" ").toLowerCase();
    return (priorityFilter === "Toutes" || item.priority === priorityFilter) && (query === "" || haystack.includes(query));
  });
}

function filterStock(items: StockItem[], search: string): StockItem[] {
  const query = sanitizeQuery(search);
  return items.filter((item) => {
    const haystack = [item.name, item.ref, item.machine, item.location, item.supplier, item.category].join(" ").toLowerCase();
    return query === "" || haystack.includes(query);
  });
}

function getCriticalStock(items: StockItem[]): StockItem[] {
  return items.filter((item) => item.qty <= item.min);
}

function createInterventionId(items: Intervention[]): string {
  return `INT-${2400 + items.length + 1}`;
}

function formatCurrency(value: number): string {
  return `${value.toFixed(2)} €`;
}

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMonthMatrix(baseDate: Date): Date[] {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const start = new Date(firstDay);
  const jsDay = firstDay.getDay();
  const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
  start.setDate(firstDay.getDate() - mondayOffset);
  const days: Date[] = [];
  for (let i = 0; i < 42; i += 1) {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    days.push(current);
  }
  return days;
}

function badgeClass(value: string): string {
  if (value === "Haute") return "bg-red-100 text-red-700 border-red-200";
  if (value === "Moyenne" || value === "En cours") return "bg-amber-100 text-amber-700 border-amber-200";
  if (value === "Terminée") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function CalendarWidget(props: {
  monthDate: Date;
  setMonthDate: (date: Date) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  historyItems: HistoryItem[];
}) {
  const { monthDate, setMonthDate, selectedDate, setSelectedDate, historyItems } = props;
  const days = useMemo(() => getMonthMatrix(monthDate), [monthDate]);
  const monthLabel = monthDate.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const historyCountByDate = useMemo(() => {
    const map: Record<string, number> = {};
    historyItems.forEach((item) => {
      map[item.date] = (map[item.date] || 0) + 1;
    });
    return map;
  }, [historyItems]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Calendrier des interventions passées</p>
          <h3 className="text-2xl font-bold capitalize">{monthLabel}</h3>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))} className="rounded-xl border border-slate-200 bg-white p-2">←</button>
          <button onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))} className="rounded-xl border border-slate-200 bg-white p-2">→</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500">
        {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((date) => {
          const key = toDateKey(date);
          const inCurrentMonth = date.getMonth() === monthDate.getMonth();
          const count = historyCountByDate[key] || 0;
          const isSelected = selectedDate === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedDate(key)}
              className={`min-h-[82px] rounded-2xl border p-2 text-left transition ${isSelected ? "border-[#173f39] bg-[#173f39]/5" : "border-slate-200 bg-white"} ${!inCurrentMonth ? "opacity-40" : ""}`}
            >
              <div className="text-sm font-semibold">{date.getDate()}</div>
              {count > 0 && <div className="mt-3 inline-flex rounded-full bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-700">{count} passée{count > 1 ? "s" : ""}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StockTable(props: { items: StockItem[]; onDelete: (id: number) => void }) {
  const { items, onDelete } = props;
  return (
    <div className="overflow-x-auto rounded-[24px] border border-slate-200">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 text-left">Pièce</th>
            <th className="px-4 py-3 text-left">Référence</th>
            <th className="px-4 py-3 text-left">Machine</th>
            <th className="px-4 py-3 text-left">Quantité</th>
            <th className="px-4 py-3 text-left">Seuil mini</th>
            <th className="px-4 py-3 text-left">Lieu</th>
            <th className="px-4 py-3 text-left">Prix</th>
            <th className="px-4 py-3 text-left">Fournisseur</th>
            <th className="px-4 py-3 text-left">Catégorie</th>
            <th className="px-4 py-3 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-slate-200 bg-white">
              <td className="px-4 py-3 font-medium">{item.name}</td>
              <td className="px-4 py-3">{item.ref}</td>
              <td className="px-4 py-3">{item.machine}</td>
              <td className="px-4 py-3 font-semibold">{item.qty}</td>
              <td className="px-4 py-3">{item.min}</td>
              <td className="px-4 py-3">{item.location}</td>
              <td className="px-4 py-3">{formatCurrency(item.price)}</td>
              <td className="px-4 py-3">{item.supplier}</td>
              <td className="px-4 py-3">{item.category}</td>
              <td className="px-4 py-3">
                <button onClick={() => onDelete(item.id)} className="rounded-xl border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50">Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DevisTable(props: { devis: DevisItem[]; onDelete: (id: number) => void }) {
  const { devis, onDelete } = props;
  const total = devis.reduce((sum, item) => sum + item.qty * item.piece.price, 0);
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-[24px] border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 text-left">Pièce</th>
              <th className="px-4 py-3 text-left">Référence</th>
              <th className="px-4 py-3 text-left">Qté</th>
              <th className="px-4 py-3 text-left">PU</th>
              <th className="px-4 py-3 text-left">Total ligne</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {devis.map((item) => (
              <tr key={item.id} className="border-t border-slate-200 bg-white">
                <td className="px-4 py-3 font-medium">{item.piece.name}</td>
                <td className="px-4 py-3">{item.piece.ref}</td>
                <td className="px-4 py-3">{item.qty}</td>
                <td className="px-4 py-3">{formatCurrency(item.piece.price)}</td>
                <td className="px-4 py-3 font-semibold">{formatCurrency(item.qty * item.piece.price)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => onDelete(item.id)} className="rounded-xl border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50">Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end">
        <div className="rounded-2xl bg-slate-900 text-white px-5 py-4 font-semibold">Total devis : {formatCurrency(total)}</div>
      </div>
    </div>
  );
}

export default function RamondinGMAO() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [priorityFilter, setPriorityFilter] = useState<string>("Toutes");
  const [interventionSearch, setInterventionSearch] = useState("");
  const [stockSearch, setStockSearch] = useState("");
  const [devisSearch, setDevisSearch] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(new Date("2026-03-01"));
  const [selectedDate, setSelectedDate] = useState("2026-03-22");

  const [interventions, setInterventions] = useState<Intervention[]>(initialInterventions);
  const [stockItems, setStockItems] = useState<StockItem[]>(initialStock);
  const [planningItems, setPlanningItems] = useState<PlanningItem[]>(initialPlanning);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(initialHistory);
  const [devisItems, setDevisItems] = useState<DevisItem[]>([]);
  const [qtyMap, setQtyMap] = useState<Record<number, number>>({});

  const [newStock, setNewStock] = useState({ name: "", ref: "", machine: "", qty: "", min: "", location: "", price: "", supplier: "", category: "Mécanique" });
  const [newPlanning, setNewPlanning] = useState({ task: "", technician: "", hour: "", date: "2026-03-25", area: "", type: "Préventive" as MaintenanceType, priority: "Moyenne" as Priority });

  const filteredInterventions = useMemo(() => filterInterventions(interventions, priorityFilter, interventionSearch), [interventions, priorityFilter, interventionSearch]);
  const filteredStock = useMemo(() => filterStock(stockItems, stockSearch), [stockItems, stockSearch]);
  const filteredStockForDevis = useMemo(() => filterStock(stockItems, devisSearch), [stockItems, devisSearch]);
  const criticalStock = useMemo(() => getCriticalStock(stockItems), [stockItems]);
  const historyForSelectedDate = useMemo(() => historyItems.filter((item) => item.date === selectedDate), [historyItems, selectedDate]);

  const stats = useMemo(() => {
    const high = interventions.filter((i) => i.priority === "Haute").length;
    const open = interventions.filter((i) => i.status !== "Terminée").length;
    const done = interventions.filter((i) => i.status === "Terminée").length;
    const availability = interventions.length ? Math.max(85, 100 - high * 2) : 100;
    return [
      { title: "Interventions ouvertes", value: open, detail: `${done} terminées` },
      { title: "Urgences", value: high, detail: "À traiter rapidement" },
      { title: "Stocks critiques", value: criticalStock.length, detail: "Pièces sous le seuil" },
      { title: "Disponibilité", value: `${availability}%`, detail: "Performance atelier" },
    ];
  }, [interventions, criticalStock.length]);

  const addStock = () => {
    if (!newStock.name || !newStock.ref || !newStock.machine || !newStock.supplier || newStock.qty === "" || newStock.min === "" || newStock.price === "") {
      alert("Merci de remplir tous les champs obligatoires pour ajouter une pièce.");
      return;
    }
    const item: StockItem = {
      id: Date.now(),
      name: newStock.name,
      ref: newStock.ref,
      machine: newStock.machine,
      qty: Number(newStock.qty),
      min: Number(newStock.min),
      location: newStock.location || "Magasin A-01",
      price: Number(newStock.price),
      supplier: newStock.supplier,
      category: newStock.category,
    };
    setStockItems((prev) => [item, ...prev]);
    setNewStock({ name: "", ref: "", machine: "", qty: "", min: "", location: "", price: "", supplier: "", category: "Mécanique" });
  };

  const addPlanning = () => {
    if (!newPlanning.task || !newPlanning.technician || !newPlanning.hour || !newPlanning.date) {
      alert("Merci de remplir tous les champs pour créer une intervention.");
      return;
    }
    const newInterventionId = createInterventionId(interventions);
    const planningItem: PlanningItem = {
      id: Date.now(),
      linkedInterventionId: newInterventionId,
      hour: newPlanning.hour,
      technician: newPlanning.technician,
      task: newPlanning.task,
      area: newPlanning.area || "Zone générale",
      status: "Planifiée",
      type: newPlanning.type,
      date: newPlanning.date,
    };
    const interventionItem: Intervention = {
      id: newInterventionId,
      title: newPlanning.task,
      equipment: newPlanning.area || "Équipement à définir",
      technician: newPlanning.technician,
      priority: newPlanning.priority,
      status: "Planifiée",
      type: newPlanning.type,
      dateLabel: `${newPlanning.date} · ${newPlanning.hour}`,
      scheduledDate: newPlanning.date,
      progress: 0,
    };
    setPlanningItems((prev) => [planningItem, ...prev]);
    setInterventions((prev) => [interventionItem, ...prev]);
    setNewPlanning({ task: "", technician: "", hour: "", date: "2026-03-25", area: "", type: "Préventive", priority: "Moyenne" });
  };

  const addToDevis = (piece: StockItem) => {
    const qty = Math.max(1, qtyMap[piece.id] || 1);
    const existing = devisItems.find((item) => item.piece.id === piece.id);
    if (existing) {
      setDevisItems((prev) => prev.map((item) => (item.piece.id === piece.id ? { ...item, qty: item.qty + qty } : item)));
    } else {
      setDevisItems((prev) => [...prev, { id: Date.now(), piece, qty }]);
    }
  };

  const deleteDevisItem = (id: number) => setDevisItems((prev) => prev.filter((item) => item.id !== id));
  const deleteStock = (id: number) => {
    setStockItems((prev) => prev.filter((item) => item.id !== id));
    setDevisItems((prev) => prev.filter((item) => item.piece.id !== id));
  };
  const deleteIntervention = (id: string) => {
    setInterventions((prev) => prev.filter((item) => item.id !== id));
    setPlanningItems((prev) => prev.filter((item) => item.linkedInterventionId !== id));
    setHistoryItems((prev) => prev.filter((item) => item.id !== `H-${id}`));
  };

  const updateInterventionStatus = (id: string, status: Status) => {
    const found = interventions.find((entry) => entry.id === id);
    if (!found) return;
    setInterventions((prev) => prev.map((entry) => {
      if (entry.id !== id) return entry;
      const progress = status === "Terminée" ? 100 : status === "En cours" ? Math.max(entry.progress, 35) : 0;
      return { ...entry, status, progress };
    }));
    setPlanningItems((prev) => prev.map((entry) => (entry.linkedInterventionId === id ? { ...entry, status } : entry)));
    if (status === "Terminée") {
      const exists = historyItems.some((history) => history.id === `H-${id}`);
      if (!exists) {
        const closedDate = found.scheduledDate || "2026-03-24";
        setHistoryItems((prev) => [{ id: `H-${id}`, date: closedDate, title: found.title, equipment: found.equipment, technician: found.technician, type: found.type, result: "Terminée" }, ...prev]);
        setSelectedDate(closedDate);
        setCalendarMonth(new Date(`${closedDate}T00:00:00`));
      }
    }
  };

  const updatePlanningStatus = (id: number, status: Status) => {
    const planning = planningItems.find((item) => item.id === id);
    if (!planning) return;
    setPlanningItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    updateInterventionStatus(planning.linkedInterventionId, status);
  };

  const cardClass = "bg-white border border-slate-200 rounded-[28px] p-5 sm:p-6 shadow-sm";
  const inputClass = "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400";
  const labelClass = "text-sm font-medium text-slate-700";

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-6">
          <aside className="bg-white border border-slate-200 rounded-[28px] p-5 shadow-sm h-fit lg:sticky lg:top-6">
            <div className="mb-6">
              <h1 className="text-3xl font-black text-[#173f39]">Ramondin</h1>
              <p className="text-sm text-slate-500">Plateforme GMAO</p>
            </div>
            <div className="space-y-2">
              {navItems.map((item) => (
                <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full rounded-2xl px-4 py-3 text-left ${activeTab === item.id ? "bg-[#173f39] text-white" : "bg-slate-50 text-slate-700"}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </aside>

          <main className="space-y-6">
            <section className={cardClass}>
              <p className="text-sm text-slate-500">Ramondin GMAO</p>
              <h2 className="text-3xl font-black mt-1">Pilotage intelligent de la maintenance</h2>
              <p className="text-slate-600 mt-3">Version restaurée complète avec dashboard, stock, planification, interventions et devis.</p>
            </section>

            {activeTab === "dashboard" && (
              <>
                <section className="grid sm:grid-cols-2 2xl:grid-cols-4 gap-4">
                  {stats.map((item) => (
                    <div key={item.title} className="bg-white border border-slate-200 rounded-[24px] p-5 shadow-sm">
                      <p className="text-sm text-slate-500">{item.title}</p>
                      <p className="text-3xl font-black mt-2">{item.value}</p>
                      <p className="text-sm text-slate-500 mt-2">{item.detail}</p>
                    </div>
                  ))}
                </section>
                <section className="grid 2xl:grid-cols-[1.15fr_0.85fr] gap-6">
                  <div className={cardClass}>
                    <CalendarWidget monthDate={calendarMonth} setMonthDate={setCalendarMonth} selectedDate={selectedDate} setSelectedDate={setSelectedDate} historyItems={historyItems} />
                  </div>
                  <div className={cardClass}>
                    <p className="text-sm text-slate-500">Interventions passées</p>
                    <h3 className="text-2xl font-bold mb-4">{selectedDate}</h3>
                    <div className="space-y-3">
                      {historyForSelectedDate.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">Aucune intervention passée à cette date.</div>
                      ) : (
                        historyForSelectedDate.map((item) => (
                          <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                            <p className="font-semibold">{item.title}</p>
                            <p className="text-sm text-slate-500 mt-1">{item.equipment}</p>
                            <p className="text-sm text-slate-500 mt-1">{item.technician} · {item.type}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>
              </>
            )}

            {activeTab === "stock" && (
              <>
                <section className={cardClass}>
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
                    <div>
                      <p className="text-sm text-slate-500">Stock</p>
                      <h2 className="text-2xl font-bold">Tableau complet des pièces</h2>
                    </div>
                    <input value={stockSearch} onChange={(e) => setStockSearch(e.target.value)} placeholder="Rechercher pièce, machine, fournisseur..." className={inputClass} />
                  </div>
                  <StockTable items={filteredStock} onDelete={deleteStock} />
                </section>
                <section className={cardClass}>
                  <div className="mb-5">
                    <p className="text-sm text-slate-500">Ajout d’une pièce</p>
                    <h2 className="text-2xl font-bold">Nouvelle pièce de stock</h2>
                  </div>
                  <div className="grid xl:grid-cols-2 gap-6">
                    <div className="space-y-2"><label className={labelClass}>Nom de la pièce</label><input className={inputClass} value={newStock.name} onChange={(e) => setNewStock({ ...newStock, name: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Référence</label><input className={inputClass} value={newStock.ref} onChange={(e) => setNewStock({ ...newStock, ref: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Machine associée</label><input className={inputClass} value={newStock.machine} onChange={(e) => setNewStock({ ...newStock, machine: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Lieu de stockage</label><input className={inputClass} value={newStock.location} onChange={(e) => setNewStock({ ...newStock, location: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Quantité disponible</label><input className={inputClass} type="number" value={newStock.qty} onChange={(e) => setNewStock({ ...newStock, qty: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Seuil minimum</label><input className={inputClass} type="number" value={newStock.min} onChange={(e) => setNewStock({ ...newStock, min: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Prix unitaire</label><input className={inputClass} type="number" step="0.01" value={newStock.price} onChange={(e) => setNewStock({ ...newStock, price: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Fournisseur</label><input className={inputClass} value={newStock.supplier} onChange={(e) => setNewStock({ ...newStock, supplier: e.target.value })} /></div>
                    <div className="space-y-2 xl:col-span-2"><label className={labelClass}>Catégorie</label><select className={inputClass} value={newStock.category} onChange={(e) => setNewStock({ ...newStock, category: e.target.value })}><option>Mécanique</option><option>Transmission</option><option>Électrique</option><option>Lubrifiant</option></select></div>
                  </div>
                  <div className="mt-6 flex justify-end"><button onClick={addStock} className="rounded-2xl bg-slate-900 text-white px-5 py-3 font-semibold">Ajouter la pièce au stock</button></div>
                </section>
              </>
            )}

            {activeTab === "planning" && (
              <>
                <section className={cardClass}>
                  <p className="text-sm text-slate-500">Planification maintenance</p>
                  <h2 className="text-2xl font-bold mb-5">Créer et planifier une intervention</h2>
                  <div className="grid xl:grid-cols-2 gap-6">
                    <div className="space-y-2"><label className={labelClass}>Titre de l’intervention</label><input className={inputClass} value={newPlanning.task} onChange={(e) => setNewPlanning({ ...newPlanning, task: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Technicien</label><input className={inputClass} value={newPlanning.technician} onChange={(e) => setNewPlanning({ ...newPlanning, technician: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Date d’intervention</label><input className={inputClass} type="date" value={newPlanning.date} onChange={(e) => setNewPlanning({ ...newPlanning, date: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Heure</label><input className={inputClass} value={newPlanning.hour} onChange={(e) => setNewPlanning({ ...newPlanning, hour: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Zone ou équipement</label><input className={inputClass} value={newPlanning.area} onChange={(e) => setNewPlanning({ ...newPlanning, area: e.target.value })} /></div>
                    <div className="space-y-2"><label className={labelClass}>Type de maintenance</label><select className={inputClass} value={newPlanning.type} onChange={(e) => setNewPlanning({ ...newPlanning, type: e.target.value as MaintenanceType })}><option>Préventive</option><option>Corrective</option><option>Inspection</option></select></div>
                    <div className="space-y-2 xl:col-span-2"><label className={labelClass}>Priorité</label><select className={inputClass} value={newPlanning.priority} onChange={(e) => setNewPlanning({ ...newPlanning, priority: e.target.value as Priority })}><option>Haute</option><option>Moyenne</option><option>Basse</option></select></div>
                  </div>
                  <div className="mt-6 flex justify-end"><button onClick={addPlanning} className="rounded-2xl bg-amber-500 text-white px-5 py-3 font-semibold">Créer l’intervention planifiée</button></div>
                </section>
                <section className={cardClass}>
                  <p className="text-sm text-slate-500">Planification maintenance</p>
                  <h2 className="text-2xl font-bold mb-5">Interventions planifiées</h2>
                  <div className="grid gap-3">
                    {planningItems.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                          <p className="font-semibold">{item.task}</p>
                          <p className="text-sm text-slate-500 mt-1">{item.date} · {item.hour} · {item.technician} · {item.area} · {item.type}</p>
                        </div>
                        <div className="flex gap-2 flex-wrap items-center">
                          <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold border ${badgeClass(item.status)}`}>{item.status}</span>
                          <button onClick={() => updatePlanningStatus(item.id, "En cours")} className="rounded-xl border px-3 py-2 text-sm">Démarrer</button>
                          <button onClick={() => updatePlanningStatus(item.id, "Terminée")} className="rounded-xl border px-3 py-2 text-sm">Clôturer</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {activeTab === "interventions" && (
              <section className={cardClass}>
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
                  <div>
                    <p className="text-sm text-slate-500">Interventions</p>
                    <h2 className="text-2xl font-bold">Liste et suivi des interventions</h2>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input value={interventionSearch} onChange={(e) => setInterventionSearch(e.target.value)} placeholder="Rechercher une intervention" className={inputClass} />
                    <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className={inputClass}>
                      <option>Toutes</option>
                      <option>Haute</option>
                      <option>Moyenne</option>
                      <option>Basse</option>
                    </select>
                  </div>
                </div>
                <div className="grid gap-4">
                  {filteredInterventions.map((item) => (
                    <div key={item.id} className="rounded-[24px] border border-slate-200 p-4 hover:shadow-md transition">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="text-xs font-semibold rounded-full px-3 py-1 border bg-slate-50 text-slate-700 border-slate-200">{item.id}</span>
                            <span className={`text-xs font-semibold rounded-full px-3 py-1 border ${badgeClass(item.priority)}`}>{item.priority}</span>
                            <span className={`text-xs font-semibold rounded-full px-3 py-1 border ${badgeClass(item.status)}`}>{item.status}</span>
                          </div>
                          <h3 className="text-lg font-bold">{item.title}</h3>
                          <p className="text-slate-600 mt-1">{item.equipment}</p>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500 mt-3">
                            <span>Technicien : {item.technician}</span>
                            <span>Type : {item.type}</span>
                            <span>{item.dateLabel}</span>
                          </div>
                        </div>
                        <div className="min-w-52 space-y-3">
                          <div>
                            <div className="flex items-center justify-between text-sm mb-2"><span className="text-slate-500">Avancement</span><span className="font-semibold">{item.progress}%</span></div>
                            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-[#173f39]" style={{ width: `${item.progress}%` }} /></div>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <button onClick={() => updateInterventionStatus(item.id, "Planifiée")} className="rounded-xl border px-3 py-2 text-sm">Planifiée</button>
                            <button onClick={() => updateInterventionStatus(item.id, "En cours")} className="rounded-xl border px-3 py-2 text-sm">En cours</button>
                            <button onClick={() => updateInterventionStatus(item.id, "Terminée")} className="rounded-xl border px-3 py-2 text-sm">Terminée</button>
                            <button onClick={() => deleteIntervention(item.id)} className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50">Supprimer</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredInterventions.length === 0 && <div className="rounded-[24px] border border-dashed border-slate-300 p-8 text-center text-slate-500">Aucune intervention trouvée avec ce filtre.</div>}
                </div>
              </section>
            )}

            {activeTab === "devis" && (
              <>
                <section className={cardClass}>
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
                    <div>
                      <p className="text-sm text-slate-500">Devis</p>
                      <h2 className="text-2xl font-bold mb-1">Créer un devis avec les pièces en stock</h2>
                    </div>
                    <input value={devisSearch} onChange={(e) => setDevisSearch(e.target.value)} placeholder="Rechercher une pièce pour le devis" className={inputClass} />
                  </div>
                  <div className="grid gap-3">
                    {filteredStockForDevis.map((piece) => (
                      <div key={piece.id} className="rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                          <p className="font-semibold">{piece.name}</p>
                          <p className="text-sm text-slate-500 mt-1">{piece.ref} · {piece.machine} · {formatCurrency(piece.price)}</p>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <input type="number" min={1} value={qtyMap[piece.id] || 1} onChange={(e) => setQtyMap((prev) => ({ ...prev, [piece.id]: Math.max(1, Number(e.target.value) || 1) }))} className="w-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400" />
                          <button onClick={() => addToDevis(piece)} className="rounded-2xl bg-[#173f39] text-white px-5 py-3 font-semibold">Ajouter au devis</button>
                        </div>
                      </div>
                    ))}
                    {filteredStockForDevis.length === 0 && <div className="rounded-[24px] border border-dashed border-slate-300 p-8 text-center text-slate-500">Aucune pièce trouvée.</div>}
                  </div>
                </section>
                <section className={cardClass}>
                  <p className="text-sm text-slate-500 mb-4">Lignes du devis</p>
                  <DevisTable devis={devisItems} onDelete={deleteDevisItem} />
                </section>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
