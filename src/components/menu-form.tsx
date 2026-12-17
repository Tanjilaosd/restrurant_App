"use client";

// Admin: form for adding and editing a menu item (same form for both jobs).
// Without itemId it's "New item" mode; with itemId it's "Edit item" mode.

import { useState } from "react";
import { useRouter } from "next/navigation";

export type MenuFormValues = {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  available: boolean;
};

export default function MenuForm({
  categories,
  initialValues,
  itemId,
}: {
  categories: { id: string; name: string }[];
  initialValues?: MenuFormValues;
  itemId?: string; // present means edit mode
}) {
  const router = useRouter();
  const isEdit = Boolean(itemId);

  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? ""
  );
  const [price, setPrice] = useState(
    initialValues ? String(initialValues.price) : ""
  );
  const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl ?? "");
  const [categoryId, setCategoryId] = useState(
    initialValues?.categoryId ?? categories[0]?.id ?? ""
  );
  const [available, setAvailable] = useState(initialValues?.available ?? true);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name,
      description,
      price: Number(price),
      imageUrl,
      categoryId,
      available,
    };

    const res = await fetch(isEdit ? `/api/menu/${itemId}` : "/api/menu", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Could not save");
      return;
    }

    // Success → go back to the menu list page
    router.push("/admin/menu");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Item name
        </label>
        <input
          id="name"
          type="text"
          required
          minLength={2}
          placeholder="e.g. Chicken Biryani"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium">
          Description (optional)
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="Short description of the dish"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className="block text-sm font-medium">
            Price (Taka)
          </label>
          <input
            id="price"
            type="number"
            required
            min={1}
            step="0.01"
            placeholder="250"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium">
            Category
          </label>
          <select
            id="categoryId"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="imageUrl" className="block text-sm font-medium">
          Image link (optional)
        </label>
        <input
          id="imageUrl"
          type="url"
          placeholder="https://..."
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-orange-500"
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={available}
          onChange={(e) => setAvailable(e.target.checked)}
          className="h-4 w-4"
        />
        Show on menu (available)
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-orange-600 px-5 py-2 font-medium text-white hover:bg-orange-500 disabled:opacity-50"
        >
          {loading ? "Saving..." : isEdit ? "Save changes" : "Add item"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/menu")}
          className="rounded-lg border px-5 py-2 font-medium hover:bg-zinc-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
