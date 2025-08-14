import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Other"];

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState([]);
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [showStats, setShowStats] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("expenses-demo");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setExpenses(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("expenses-demo", JSON.stringify(expenses));
  }, [expenses]);

  function addExpense() {
    const amt = parseFloat(amount);
    if (!desc.trim() || isNaN(amt) || amt <= 0) return;
    const item = {
      id: crypto.randomUUID(),
      desc: desc.trim(),
      amount: +amt.toFixed(2),
      category,
      date,
    };
    setExpenses((prev) => [item, ...prev]);
    setDesc("");
    setAmount("");
  }

  function deleteExpense(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const visibleExpenses = useMemo(() => {
    let list = expenses
      .filter((e) =>
        !query.trim() ? true : e.desc.toLowerCase().includes(query.toLowerCase())
      )
      .filter((e) => (categoryFilter === "All" ? true : e.category === categoryFilter));

    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "amount") cmp = a.amount - b.amount;
      else if (sortKey === "date") cmp = a.date.localeCompare(b.date);
      else if (sortKey === "desc") cmp = a.desc.localeCompare(b.desc);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [expenses, query, categoryFilter, sortKey, sortDir]);

  const totalSpend = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const totalsByCategory = useMemo(() => {
    return expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
  }, [expenses]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-100 to-gray-200 text-gray-900 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-800">
            💰 Expense Tracker
          </h1>
          <button
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
            onClick={() => setShowStats((s) => !s)}
          >
            {showStats ? "Hide Stats" : "Show Stats"}
          </button>
        </header>

        {/* Add Expense Form */}
        <section className="bg-white rounded-2xl shadow-lg p-6 grid md:grid-cols-5 gap-4">
          <input
            className="border rounded-lg px-3 py-2 md:col-span-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            placeholder="Description (e.g., Coffee)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <input
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            placeholder="Amount"
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button
            onClick={addExpense}
            className="md:col-span-5 bg-indigo-600 text-white rounded-lg py-2 hover:bg-indigo-700 transition"
          >
            ➕ Add Expense
          </button>
        </section>

        {/* Filters */}
        <section className="bg-white rounded-2xl shadow-lg p-6 grid md:grid-cols-4 gap-4">
          <input
            className="border rounded-lg px-3 py-2 md:col-span-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            placeholder="Search description..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option>All</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              className={`flex-1 border rounded-lg px-3 py-2 transition ${
                sortKey === "date" ? "bg-indigo-50 border-indigo-400" : ""
              }`}
              onClick={() => toggleSort("date")}
              title="Sort by date"
            >
              📅 Date {sortKey === "date" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </button>
            <button
              className={`flex-1 border rounded-lg px-3 py-2 transition ${
                sortKey === "amount" ? "bg-indigo-50 border-indigo-400" : ""
              }`}
              onClick={() => toggleSort("amount")}
              title="Sort by amount"
            >
              💵 Amount {sortKey === "amount" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </button>
            <button
              className={`flex-1 border rounded-lg px-3 py-2 transition ${
                sortKey === "desc" ? "bg-indigo-50 border-indigo-400" : ""
              }`}
              onClick={() => toggleSort("desc")}
              title="Sort by description"
            >
              📝 Name {sortKey === "desc" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </button>
          </div>
        </section>

        {/* Stats */}
        {showStats && (
          <section className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">📊 Statistics</h2>
              <span className="text-sm text-gray-500">
                Total Items: {expenses.length}
              </span>
            </div>
            <div className="mt-2 grid md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4 bg-indigo-50">
                <div className="text-sm text-gray-500">Total Spent</div>
                <div className="text-2xl font-bold text-indigo-700">
                  ₹ {totalSpend.toFixed(2)}
                </div>
              </div>
              <div className="md:col-span-2 border rounded-lg p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-2">By Category</div>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(totalsByCategory).length === 0 && (
                    <span className="text-gray-400">No data yet</span>
                  )}
                  {Object.entries(totalsByCategory)
                    .sort((a, b) => b[1] - a[1])
                    .map(([cat, amt]) => (
                      <span
                        key={cat}
                        className="px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200"
                      >
                        {cat}: ₹ {amt.toFixed(2)}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Expense List */}
        <section className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold">📜 Expenses</h2>
            {visibleExpenses.length === 0 && (
              <span className="text-sm text-gray-500">Nothing to show</span>
            )}
          </div>
          <ul className="divide-y">
            {visibleExpenses.map((e) => (
              <li
                key={e.id}
                className="p-4 flex items-center justify-between hover:bg-gray-50 transition"
              >
                <div>
                  <div className="font-medium">{e.desc}</div>
                  <div className="text-sm text-gray-500">
                    {e.category} • {new Date(e.date + "T00:00:00").toDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-indigo-700">
                    ₹ {e.amount.toFixed(2)}
                  </div>
                  <button
                    onClick={() => deleteExpense(e.id)}
                    className="text-red-600 hover:text-red-800 font-medium"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Footer */}
        <section className="flex items-center justify-between text-sm text-gray-500">
          <button
            className="hover:underline"
            onClick={() => {
              if (confirm("Clear all expenses?")) setExpenses([]);
            }}
          >
            🗑 Clear All
          </button>
        </section>
      </div>
    </div>
  );
}
