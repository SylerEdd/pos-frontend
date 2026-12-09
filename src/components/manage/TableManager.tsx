import { useEffect, useState } from "react";
import { getAllTabs, createTab, deleteTabById } from "../../api/tabApi";
import { Trash2, Plus, X } from "lucide-react";
import { Button, Card, EmptyState, Field } from "../ui";

interface Tab {
  id: number;
  tableNumber: string;
  tableStatus: string;
  createdAt: string;
}

export function TableManager() {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newTableNumber, setNewTableNumber] = useState("");
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const fetchTabs = () => {
    setIsLoading(true);
    getAllTabs()
      .then((res) => setTabs(res.data))
      .catch(() => setTabs([]))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchTabs();
  }, []);

  const handleAdd = async () => {
    if (!newTableNumber.trim()) return setFormError("Enter a table number — it can't be blank.");
    if (tabs.some((t) => t.tableNumber === newTableNumber)) {
      return setFormError(`Table #${newTableNumber} already exists — pick a different number.`);
    }
    try {
      setAdding(true);
      await createTab(newTableNumber);
      setNewTableNumber("");
      setShowForm(false);
      setFormError("");
      fetchTabs();
    } catch {
      setFormError("That table could not be added. Try again.");
    } finally {
      setAdding(false);
    }
  };

  if (isLoading) return <p className="py-16 text-center text-muted">Loading tables…</p>;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Tables</h2>
          <p className="text-sm text-muted">{tabs.length} tables on the floor plan</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Add table
        </Button>
      </div>

      {showForm && (
        <Card className="mb-5 p-5 animate-fade-up">
          <Field
            label="Table number"
            type="text"
            inputMode="numeric"
            value={newTableNumber}
            onChange={(e) => {
              const v = e.target.value;
              if (v && !/^\d+$/.test(v)) setFormError("Only numbers are allowed — e.g. 5.");
              else { setFormError(""); setNewTableNumber(v); }
            }}
            placeholder="e.g. 5"
            error={formError}
          />
          <div className="mt-4 flex gap-2">
            <Button disabled={adding} onClick={handleAdd}>{adding ? "Adding…" : "Add table"}</Button>
            <Button variant="ghost" onClick={() => { setShowForm(false); setFormError(""); }}>Cancel</Button>
          </div>
        </Card>
      )}

      {tabs.length === 0 ? (
        <EmptyState title="No tables yet" body="Add your first table above — just its number — and it will appear on the dashboard." />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tabs.map((tab) => (
            <Card key={tab.id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-ink">Table {tab.tableNumber}</p>
                <p className="text-xs text-muted">{tab.tableStatus === "occupied" ? "Occupied" : "Free"}</p>
              </div>
              {confirmDeleteId === tab.id ? (
                <span className="flex items-center gap-1">
                  <button type="button" onClick={async () => { await deleteTabById(tab.id); setConfirmDeleteId(null); fetchTabs(); }} className="flex min-h-10 cursor-pointer items-center rounded-lg bg-danger px-3 text-xs font-semibold text-white">Delete?</button>
                  <button type="button" aria-label="Cancel delete" onClick={() => setConfirmDeleteId(null)} className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-black/5"><X size={16} /></button>
                </span>
              ) : (
                <button type="button" aria-label={`Delete table ${tab.tableNumber}`} onClick={() => setConfirmDeleteId(tab.id)} className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={16} /></button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
