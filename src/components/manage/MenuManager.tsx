import { useEffect, useState } from "react";
import { getAllMenuItems, createMenuItem, updateMenuItem, deleteMenuItemById } from "../../api/menuItemApi";
import { Trash2, Plus, Pencil, Check, X } from "lucide-react";
import { Button, Card, EmptyState, Field } from "../ui";

const SECTIONS = ["FOOD", "DRINK", "COCKTAIL", "BEER", "WINE"] as const;
type SectionType = (typeof SECTIONS)[number];

interface MenuItem {
  id: number;
  name: string;
  price: number;
  section: SectionType;
  createdAt: string;
}

export function MenuManager() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState("");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newSection, setNewSection] = useState<SectionType>("FOOD");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editError, setEditError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const fetchItems = () => {
    setIsLoading(true);
    getAllMenuItems()
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return setFormError("Give the item a name — it can't be blank.");
    if (!newPrice || parseFloat(newPrice) <= 0) return setFormError("Enter a price above €0 — e.g. 7.99.");
    if (items.some((i) => i.name.toLowerCase() === newName.trim().toLowerCase())) {
      return setFormError(`"${newName.trim()}" already exists — pick a different name.`);
    }
    try {
      setAdding(true);
      await createMenuItem(newName.trim(), parseFloat(newPrice), newSection);
      setNewName("");
      setNewPrice("");
      setNewSection("FOOD");
      setShowForm(false);
      setFormError("");
      fetchItems();
    } catch {
      setFormError("That item could not be added. Try again.");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: number) => {
    await deleteMenuItemById(id);
    setConfirmDeleteId(null);
    fetchItems();
  };

  const handleEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(item.price.toString());
    setEditError("");
  };

  const handleConfirmEdit = async (id: number) => {
    if (!editName.trim()) return setEditError("Give the item a name — it can't be blank.");
    if (!editPrice || parseFloat(editPrice) <= 0) return setEditError("Enter a price above €0.");
    await updateMenuItem(id, { name: editName.trim(), price: parseFloat(editPrice) });
    setEditingId(null);
    setEditError("");
    fetchItems();
  };

  if (isLoading) return <p className="py-16 text-center text-muted">Loading menu items…</p>;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Menu items</h2>
          <p className="text-sm text-muted">{items.length} items · prices shown to staff and on receipts</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Add item
        </Button>
      </div>

      {showForm && (
        <Card className="mb-5 p-5 animate-fade-up">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
            <Field label="Item name" value={newName} onChange={(e) => { setFormError(""); setNewName(e.target.value); }} placeholder="e.g. Pornstar Martini" error={undefined} />
            <Field label="Price (€)" type="text" inputMode="decimal" value={newPrice} onChange={(e) => { const v = e.target.value; if (v && !/^\d*\.?\d*$/.test(v)) setFormError("Only numbers are allowed for pricing — e.g. 7.99."); else { setFormError(""); setNewPrice(v); } }} placeholder="7.99" />
            <div>
              <label htmlFor="new-section" className="mb-1.5 block text-sm font-medium text-ink">Section</label>
              <select id="new-section" value={newSection} onChange={(e) => setNewSection(e.target.value as SectionType)} className="h-12 w-full rounded-xl border border-black/15 bg-surface px-4 text-[15px] focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15">
                {SECTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {formError && <p role="alert" className="mt-3 text-sm text-danger">{formError}</p>}
          <div className="mt-4 flex gap-2">
            <Button disabled={adding} onClick={handleAdd}>{adding ? "Adding…" : "Add item"}</Button>
            <Button variant="ghost" onClick={() => { setShowForm(false); setFormError(""); }}>Cancel</Button>
          </div>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState title="No menu items yet" body="Add your first item above — name, price and section — and it will appear on the order screen." />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {items.map((item) => (
            <Card key={item.id} className="p-4">
              {editingId === item.id ? (
                <div className="flex flex-col gap-3">
                  <Field label="Item name" value={editName} onChange={(e) => { setEditError(""); setEditName(e.target.value); }} />
                  <Field label="Price (€)" type="text" inputMode="decimal" value={editPrice} onChange={(e) => { const v = e.target.value; if (v && !/^\d*\.?\d*$/.test(v)) setEditError("Only numbers are allowed for pricing."); else { setEditError(""); setEditPrice(v); } }} />
                  {editError && <p role="alert" className="text-sm text-danger">{editError}</p>}
                  <div className="flex gap-2">
                    <button type="button" aria-label="Save" onClick={() => handleConfirmEdit(item.id)} className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-sage-soft text-forest hover:bg-sage hover:text-white"><Check size={16} /></button>
                    <button type="button" aria-label="Cancel editing" onClick={() => setEditingId(null)} className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-black/10 text-ink-soft hover:bg-black/5"><X size={16} /></button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-ink">{item.name}</span>
                  <span className="text-sm font-bold tabular-nums text-ink">€{item.price.toFixed(2)}</span>
                  <span className="text-xs font-medium tracking-wide text-muted uppercase">{item.section}</span>
                  <div className="mt-2 flex gap-1 border-t border-black/5 pt-2">
                    <button type="button" aria-label={`Edit ${item.name}`} onClick={() => handleEdit(item)} className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-black/5 hover:text-ink"><Pencil size={16} /></button>
                    {confirmDeleteId === item.id ? (
                      <span className="flex items-center gap-1">
                        <button type="button" onClick={() => handleDelete(item.id)} className="flex min-h-10 cursor-pointer items-center rounded-lg bg-danger px-3 text-xs font-semibold text-white">Delete?</button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)} className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-black/5"><X size={16} /></button>
                      </span>
                    ) : (
                      <button type="button" aria-label={`Delete ${item.name}`} onClick={() => setConfirmDeleteId(item.id)} className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={16} /></button>
                    )}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
