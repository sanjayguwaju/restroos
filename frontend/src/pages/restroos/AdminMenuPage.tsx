import { menuService, type Category, type MenuItem } from "@/services/menuService";
import axios from "axios";
import { Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

const BACKEND_ORIGIN =
  (import.meta.env.VITE_API_URL || "http://localhost:8080/api").replace(/\/api$/, "");

export default function AdminMenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);

  // Category form
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Item form
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [vegetarian, setVegetarian] = useState(false);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState("15");

  const loadAll = async () => {
    try {
      const [cats, menuItems] = await Promise.all([
        menuService.getAdminCategories(),
        menuService.getAdminItems(),
      ]);
      setCategories(cats);
      setItems(menuItems);
      if (!categoryId && cats.length > 0) {
        setCategoryId(String(cats[0].id));
      }
    } catch {
      toast.error("Failed to load menu data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await menuService.createCategory({ name: catName, description: catDesc });
      toast.success("Category created");
      setCatName("");
      setCatDesc("");
      loadAll();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Failed to add category");
    }
  };

  const handleCreateItem = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await menuService.createItem({
        name,
        description,
        price: Number(price),
        categoryId: Number(categoryId),
        vegetarian,
        prepTimeMinutes: Number(prepTimeMinutes) || 15,
        available: true,
      });
      toast.success("Menu item added");
      setName("");
      setDescription("");
      setPrice("");
      loadAll();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Failed to add item");
    }
  };

  const handlePhotoUpload = async (itemId: number, file?: File) => {
    if (!file) return;
    try {
      await menuService.uploadPhoto(itemId, file);
      toast.success("Photo uploaded");
      loadAll();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Upload failed");
    }
  };

  const handleToggle = async (id: number) => {
    await menuService.toggleAvailability(id);
    toast.success("Availability updated");
    loadAll();
  };

  const handleDeleteItem = async (id: number) => {
    await menuService.deleteItem(id);
    toast.success("Item deleted");
    loadAll();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Menu &amp; Category Management
      </h1>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Category */}
        <form
          onSubmit={handleCreateCategory}
          className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="text-lg font-semibold">Add Category</h2>
          <input
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Category name (e.g., Starters)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
          />
          <input
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Short description"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>

          <div className="flex flex-wrap gap-2 pt-2">
            {categories.map((c) => (
              <span
                key={c.id}
                className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800"
              >
                {c.name}
              </span>
            ))}
          </div>
        </form>

        {/* Add Menu Item */}
        <form
          onSubmit={handleCreateItem}
          className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="text-lg font-semibold">Add Menu Item</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dish name"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
            />
            <input
              required
              type="number"
              step="0.01"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price (Rs.)"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              value={prepTimeMinutes}
              onChange={(e) => setPrepTimeMinutes(e.target.value)}
              placeholder="Prep time (mins)"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
            />
          </div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={vegetarian}
              onChange={(e) => setVegetarian(e.target.checked)}
            />
            Vegetarian dish
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> Add Dish
          </button>
        </form>
      </div>

      {/* Items Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600 dark:border-gray-800 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3">Dish</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Photo</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium">
                  {item.name}
                  <span className="ml-2 text-xs text-gray-400">
                    ({item.vegetarian ? "Veg" : "Non-Veg"})
                  </span>
                </td>
                <td className="px-4 py-3">{item.categoryName}</td>
                <td className="px-4 py-3 font-semibold">Rs. {Number(item.price).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggle(item.id)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.available
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {item.available ? "Available" : "Sold Out"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {item.imageUrl && (
                      <img
                        src={`${BACKEND_ORIGIN}${item.imageUrl}`}
                        alt={item.name}
                        className="h-9 w-9 rounded object-cover"
                      />
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50">
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(item.id, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
