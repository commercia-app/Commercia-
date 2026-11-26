"use client";

import { useMemo, useState } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Wallet, Users, Menu,
  Plus, Search, TrendingUp, TrendingDown, AlertTriangle, Store,
  X, ChartNoAxesCombined
} from "lucide-react";

type Product = { id: number; name: string; category: string; buy: number; price: number; stock: number };
type Sale = { id: number; product: string; quantity: number; total: number; date: string };
type Expense = { id: number; label: string; amount: number; date: string };

const initialProducts: Product[] = [
  { id: 1, name: "Riz 5 kg", category: "Alimentation", buy: 3000, price: 4000, stock: 18 },
  { id: 2, name: "Huile 1 L", category: "Alimentation", buy: 900, price: 1200, stock: 7 },
  { id: 3, name: "Savon", category: "Hygiène", buy: 250, price: 400, stock: 32 },
  { id: 4, name: "Eau minérale", category: "Boissons", buy: 200, price: 300, stock: 5 },
];
const money = (n: number) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
const today = new Date().toLocaleDateString("fr-FR");

export default function Home() {
  const [tab, setTab] = useState("Accueil");
  const [products, setProducts] = useState(initialProducts);
  const [sales, setSales] = useState<Sale[]>([
    { id: 1, product: "Riz 5 kg", quantity: 2, total: 8000, date: today },
    { id: 2, product: "Savon", quantity: 3, total: 1200, date: today },
  ]);
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: 1, label: "Transport", amount: 1500, date: today },
  ]);
  const [search, setSearch] = useState("");
  const [showProduct, setShowProduct] = useState(false);
  const [showSale, setShowSale] = useState(false);
  const [showExpense, setShowExpense] = useState(false);
  const [productForm, setProductForm] = useState({ name: "", category: "", buy: "", price: "", stock: "" });
  const [saleForm, setSaleForm] = useState({ productId: "", quantity: "1" });
  const [expenseForm, setExpenseForm] = useState({ label: "", amount: "" });

  const revenue = sales.reduce((s, x) => s + x.total, 0);
  const costOfSales = sales.reduce((sum, sale) => {
    const p = products.find(x => x.name === sale.product);
    return sum + (p ? p.buy * sale.quantity : 0);
  }, 0);
  const totalExpenses = expenses.reduce((s, x) => s + x.amount, 0);
  const estimatedProfit = revenue - costOfSales - totalExpenses;
  const lowStock = products.filter(p => p.stock <= 5).length;
  const filtered = useMemo(() => products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [products, search]);

  function addProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!productForm.name || !productForm.price || !productForm.stock) return;
    setProducts(prev => [...prev, {
      id: Date.now(), name: productForm.name, category: productForm.category || "Divers",
      buy: Number(productForm.buy || 0), price: Number(productForm.price), stock: Number(productForm.stock)
    }]);
    setProductForm({ name: "", category: "", buy: "", price: "", stock: "" });
    setShowProduct(false);
  }
  function addSale(e: React.FormEvent) {
    e.preventDefault();
    const p = products.find(x => x.id === Number(saleForm.productId));
    const q = Number(saleForm.quantity);
    if (!p || q < 1 || p.stock < q) return;
    setSales(prev => [{ id: Date.now(), product: p.name, quantity: q, total: p.price * q, date: today }, ...prev]);
    setProducts(prev => prev.map(x => x.id === p.id ? { ...x, stock: x.stock - q } : x));
    setShowSale(false);
    setSaleForm({ productId: "", quantity: "1" });
  }
  function addExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!expenseForm.label || Number(expenseForm.amount) <= 0) return;
    setExpenses(prev => [{ id: Date.now(), label: expenseForm.label, amount: Number(expenseForm.amount), date: today }, ...prev]);
    setShowExpense(false);
    setExpenseForm({ label: "", amount: "" });
  }

  const nav = [
    { label: "Accueil", icon: LayoutDashboard },
    { label: "Produits", icon: Package },
    { label: "Ventes", icon: ShoppingCart },
    { label: "Dépenses", icon: Wallet },
  ];

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-emerald-950/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-900 p-2 text-white"><Store size={22}/></div>
            <div><div className="text-lg font-extrabold tracking-tight text-emerald-950">Commercia</div><div className="text-xs text-slate-500">Ton commerce, mieux organisé.</div></div>
          </div>
          <div className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">Espace démo</div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-5 md:grid-cols-[210px_1fr]">
        <aside className="hidden md:block">
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">Menu</div>
            {nav.map(item => <button key={item.label} onClick={() => setTab(item.label)} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold ${tab === item.label ? "bg-emerald-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}><item.icon size={18}/>{item.label}</button>)}
          </div>
          <div className="mt-3 rounded-2xl bg-emerald-950 p-4 text-white"><div className="text-sm font-bold">Bienvenue !</div><p className="mt-1 text-xs leading-5 text-emerald-100">Cette version est une démonstration locale. Les données ne sont pas encore sauvegardées en ligne.</p></div>
        </aside>

        <section className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><p className="text-sm text-slate-500">Bonjour 👋</p><h1 className="text-2xl font-extrabold text-emerald-950">{tab === "Accueil" ? "Vue d'ensemble" : tab}</h1><p className="mt-1 text-sm text-slate-500">Voici la situation de votre commerce aujourd'hui.</p></div>
            <div className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 sm:block">{today}</div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Metric title="Ventes enregistrées" value={money(revenue)} icon={<ShoppingCart size={18}/>} note={`${sales.length} opération(s)`}/>
            <Metric title="Bénéfice estimé" value={money(estimatedProfit)} icon={<TrendingUp size={18}/>} note="Après coût des produits et dépenses"/>
            <Metric title="Dépenses" value={money(totalExpenses)} icon={<TrendingDown size={18}/>} note={`${expenses.length} dépense(s)`}/>
            <Metric title="Produits en alerte" value={String(lowStock)} icon={<AlertTriangle size={18}/>} note="Stock inférieur ou égal à 5"/>
          </div>

          {tab === "Accueil" && <div className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-emerald-950">Dernières ventes</h2><button onClick={() => setTab("Ventes")} className="text-sm font-semibold text-emerald-800">Tout voir</button></div>
              <SalesTable sales={sales.slice(0, 5)}/>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="mb-3 font-bold text-emerald-950">Alertes de stock</h2>
              {products.filter(p => p.stock <= 5).length === 0 ? <p className="text-sm text-slate-500">Aucune alerte pour le moment.</p> : products.filter(p => p.stock <= 5).map(p => <div key={p.id} className="mb-2 flex items-center justify-between rounded-xl bg-amber-50 p-3"><div><div className="text-sm font-semibold">{p.name}</div><div className="text-xs text-amber-800">Stock faible</div></div><span className="font-bold text-amber-900">{p.stock}</span></div>)}
            </div>
          </div>}

          {tab === "Produits" && <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row"><div><h2 className="font-bold text-emerald-950">Catalogue des produits</h2><p className="text-sm text-slate-500">{products.length} produit(s)</p></div><button onClick={() => setShowProduct(true)} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white"><Plus size={17}/> Ajouter un produit</button></div>
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200 px-3"><Search size={17} className="text-slate-400"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un produit..." className="w-full py-3 text-sm outline-none"/></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs uppercase text-slate-400"><tr><th className="py-3">Produit</th><th>Catégorie</th><th>Prix vente</th><th>Stock</th></tr></thead><tbody>{filtered.map(p => <tr key={p.id} className="border-t border-slate-100"><td className="py-3 font-semibold">{p.name}</td><td>{p.category}</td><td>{money(p.price)}</td><td><span className={p.stock <= 5 ? "font-bold text-amber-700" : "text-slate-700"}>{p.stock}</span></td></tr>)}</tbody></table></div>
          </div>}

          {tab === "Ventes" && <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-emerald-950">Historique des ventes</h2><p className="text-sm text-slate-500">Toutes les ventes enregistrées dans cette démo.</p></div><button onClick={() => setShowSale(true)} className="flex items-center gap-2 rounded-xl bg-emerald-900 px-3 py-2.5 text-sm font-bold text-white"><Plus size={17}/> Nouvelle vente</button></div><SalesTable sales={sales}/></div>}

          {tab === "Dépenses" && <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-emerald-950">Dépenses du commerce</h2><p className="text-sm text-slate-500">Suivez les sorties d'argent.</p></div><button onClick={() => setShowExpense(true)} className="flex items-center gap-2 rounded-xl bg-emerald-900 px-3 py-2.5 text-sm font-bold text-white"><Plus size={17}/> Ajouter</button></div>{expenses.map(x => <div key={x.id} className="flex items-center justify-between border-t border-slate-100 py-3"><div><div className="font-semibold">{x.label}</div><div className="text-xs text-slate-500">{x.date}</div></div><div className="font-bold text-rose-700">− {money(x.amount)}</div></div>)}</div>}

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <QuickAction label="Ajouter un produit" onClick={() => setShowProduct(true)} icon={<Package size={18}/>}/>
            <QuickAction label="Enregistrer une vente" onClick={() => setShowSale(true)} icon={<ShoppingCart size={18}/>}/>
            <QuickAction label="Ajouter une dépense" onClick={() => setShowExpense(true)} icon={<Wallet size={18}/>}/>
          </div>
          <p className="mt-5 text-center text-xs text-slate-400">Commercia · Version prototype · Montants en FCFA</p>
        </section>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-2 md:hidden">
        {nav.map(item => <button key={item.label} onClick={() => setTab(item.label)} className={`flex flex-col items-center gap-1 rounded-lg py-1 text-[11px] font-semibold ${tab === item.label ? "text-emerald-900" : "text-slate-400"}`}><item.icon size={20}/>{item.label}</button>)}
      </nav>
      <div className="h-16 md:hidden"/>

      {showProduct && <Modal title="Ajouter un produit" close={() => setShowProduct(false)}><form onSubmit={addProduct} className="space-y-3"><Field label="Nom du produit"><input required value={productForm.name} onChange={e => setProductForm({...productForm,name:e.target.value})} placeholder="Ex. Sucre 1 kg" className="input"/></Field><Field label="Catégorie"><input value={productForm.category} onChange={e => setProductForm({...productForm,category:e.target.value})} placeholder="Ex. Alimentation" className="input"/></Field><div className="grid grid-cols-2 gap-3"><Field label="Prix d'achat (FCFA)"><input type="number" min="0" value={productForm.buy} onChange={e => setProductForm({...productForm,buy:e.target.value})} className="input"/></Field><Field label="Prix de vente (FCFA)"><input required type="number" min="1" value={productForm.price} onChange={e => setProductForm({...productForm,price:e.target.value})} className="input"/></Field></div><Field label="Quantité en stock"><input required type="number" min="0" value={productForm.stock} onChange={e => setProductForm({...productForm,stock:e.target.value})} className="input"/></Field><Submit>Enregistrer le produit</Submit></form></Modal>}
      {showSale && <Modal title="Enregistrer une vente" close={() => setShowSale(false)}><form onSubmit={addSale} className="space-y-3"><Field label="Produit"><select required value={saleForm.productId} onChange={e => setSaleForm({...saleForm,productId:e.target.value})} className="input"><option value="">Choisir un produit</option>{products.map(p => <option key={p.id} value={p.id}>{p.name} — stock : {p.stock}</option>)}</select></Field><Field label="Quantité vendue"><input required type="number" min="1" value={saleForm.quantity} onChange={e => setSaleForm({...saleForm,quantity:e.target.value})} className="input"/></Field><Submit>Valider la vente</Submit></form></Modal>}
      {showExpense && <Modal title="Ajouter une dépense" close={() => setShowExpense(false)}><form onSubmit={addExpense} className="space-y-3"><Field label="Motif de la dépense"><input required value={expenseForm.label} onChange={e => setExpenseForm({...expenseForm,label:e.target.value})} placeholder="Ex. Transport" className="input"/></Field><Field label="Montant (FCFA)"><input required type="number" min="1" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm,amount:e.target.value})} className="input"/></Field><Submit>Enregistrer la dépense</Submit></form></Modal>}
    </main>
  );
}

function Metric({title,value,icon,note}:{title:string;value:string;icon:React.ReactNode;note:string}) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4"><div className="mb-3 flex items-center justify-between text-slate-500"><span className="text-xs font-semibold sm:text-sm">{title}</span><span className="rounded-lg bg-emerald-50 p-2 text-emerald-900">{icon}</span></div><div className="break-words text-lg font-extrabold text-emerald-950 sm:text-xl">{value}</div><p className="mt-1 text-[11px] text-slate-400">{note}</p></div>;
}
function QuickAction({label,onClick,icon}:{label:string;onClick:()=>void;icon:React.ReactNode}) {
  return <button onClick={onClick} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold text-emerald-950 hover:bg-emerald-50 sm:text-sm">{icon}{label}</button>;
}
function SalesTable({sales}:{sales:Sale[]}) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[440px] text-left text-sm"><thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Produit</th><th>Quantité</th><th>Total</th><th>Date</th></tr></thead><tbody>{sales.map(s => <tr key={s.id} className="border-t border-slate-100"><td className="py-3 font-semibold">{s.product}</td><td>{s.quantity}</td><td className="font-bold text-emerald-900">{money(s.total)}</td><td className="text-slate-500">{s.date}</td></tr>)}</tbody></table>{sales.length===0 && <p className="py-6 text-center text-sm text-slate-400">Aucune vente enregistrée.</p>}</div>;
}
function Modal({title,close,children}:{title:string;close:()=>void;children:React.ReactNode}) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"><div className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 sm:max-w-md sm:rounded-2xl"><div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-extrabold text-emerald-950">{title}</h3><button onClick={close} className="rounded-lg p-2 text-slate-500"><X size={20}/></button></div>{children}</div></div>;
}
function Field({label,children}:{label:string;children:React.ReactNode}) { return <label className="block text-sm font-semibold text-slate-700">{label}<div className="mt-1">{children}</div></label>; }
function Submit({children}:{children:React.ReactNode}) { return <button className="w-full rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800">{children}</button>; }