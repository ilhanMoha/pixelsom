import { useEffect, useState } from "react";
import { createLicensedImage, deleteMyImage, fetchMyUploadedImages, updateMyImage } from "../services/imageApi";
import { getCurrentUser, isAdmin, isAuthenticated } from "../utils/auth";
import { useNavigate } from "react-router-dom";

function AdminUpload() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [form, setForm] = useState({
    title: "",
    category: "",
    imageUrl: "",
    assetType: "image",
    tags: "",
    tier: "free",
    price: 0,
    sourceName: "Leonardo AI",
    sourceUrl: "",
    authorName: "",
    licenseType: "cc0",
    licenseProofUrl: "",
    requiresAttribution: false,
    commercialUseAllowed: true,
  });
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [myImages, setMyImages] = useState([]);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
      return;
    }

    if (!isAdmin()) {
      navigate("/");
    }
  }, [navigate]);

  const loadMyImages = async () => {
    try {
      setListLoading(true);
      const data = await fetchMyUploadedImages();
      setMyImages(data);
    } catch {
      setMyImages([]);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated() && isAdmin()) {
      loadMyImages();
    }
  }, []);

  const resetForm = () => {
    setForm((prev) => ({
      ...prev,
      title: "",
      category: "",
      imageUrl: "",
      assetType: "image",
      tags: "",
      tier: "free",
      price: 0,
      sourceUrl: "",
      authorName: "",
      licenseType: "cc0",
      licenseProofUrl: "",
      requiresAttribution: false,
      commercialUseAllowed: true,
    }));
    setEditingId(null);
  };

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated()) {
      navigate("/login");
      return;
    }

    if (!isAdmin()) {
      navigate("/");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const payload = {
        ...form,
        price: form.tier === "premium" ? Number(form.price || 0) : 0,
        tags: form.tags,
      };

      if (editingId) {
        await updateMyImage(editingId, payload);
        setMessage("Sawirka waa la cusbooneysiiyay.");
      } else {
        await createLicensedImage(payload);
        setMessage("Licensed image added successfully.");
      }

      await loadMyImages();
      resetForm();
    } catch (err) {
      setMessage(err?.response?.data?.message || "Failed to add image");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (img) => {
    setEditingId(img._id);
    setForm({
      title: img.title || "",
      category: img.category || "",
      imageUrl: img.imageUrl || "",
      assetType: img.assetType || "image",
      tags: Array.isArray(img.tags) ? img.tags.join(", ") : "",
      tier: img.tier || "free",
      price: Number(img.price || 0),
      sourceName: img.sourceName || "Leonardo AI",
      sourceUrl: img.sourceUrl || "",
      authorName: img.authorName || "",
      licenseType: img.licenseType || "cc0",
      licenseProofUrl: img.licenseProofUrl || "",
      requiresAttribution: Boolean(img.requiresAttribution),
      commercialUseAllowed: img.commercialUseAllowed !== false,
    });
    setMessage("Waxaad ku jirtaa edit mode.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Ma hubtaa inaad tirtirayso sawirkan?");
    if (!confirmed) return;

    try {
      await deleteMyImage(id);
      setMessage("Sawirka waa la tirtiray.");
      await loadMyImages();
    } catch (err) {
      setMessage(err?.response?.data?.message || "Delete ma shaqeyn.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-2xl mx-auto bg-white shadow rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Soo Gelinta Sawirrada Admin</h1>
        <p className="text-sm text-slate-600 mb-2">Kaliya admin ayaa soo gelin kara sawirro leh rukhsad (license) sax ah.</p>
        <p className="text-sm text-slate-600 mb-2">Source-kaaga: Leonardo AI (adiga kuu gaar ah).</p>
        <p className="text-xs text-slate-500 mb-6">Waxaad ku jirtaa: {user?.email || "lama yaqaan"}</p>
        {editingId && (
          <p className="text-sm text-amber-700 mb-4">
            Edit Mode: waxaad hadda wax ka beddeleysaa hal sawir.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full border rounded px-3 py-2" placeholder="Cinwaanka sawirka (Title)" value={form.title} onChange={(e) => update("title", e.target.value)} required />
          <input className="w-full border rounded px-3 py-2" placeholder="Qeybta (Category)" value={form.category} onChange={(e) => update("category", e.target.value)} required />
          <input className="w-full border rounded px-3 py-2" placeholder="Link-ga sawirka (Image URL)" value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} required />
          <select className="w-full border rounded px-3 py-2" value={form.assetType} onChange={(e) => update("assetType", e.target.value)}>
            <option value="image">Sawir (Image)</option>
            <option value="icon">Astaamo (Icon)</option>
            <option value="vector">Vector</option>
          </select>
          <input className="w-full border rounded px-3 py-2" placeholder="Tags (ku kala saar comma ,)" value={form.tags} onChange={(e) => update("tags", e.target.value)} />

          <div className="grid grid-cols-2 gap-3">
            <select className="border rounded px-3 py-2" value={form.tier} onChange={(e) => update("tier", e.target.value)}>
              <option value="free">Bilaash (Free)</option>
              <option value="premium">Lacag (Premium)</option>
            </select>
            <input type="number" min="0" className="border rounded px-3 py-2" placeholder="Qiimaha (Price)" value={form.price} onChange={(e) => update("price", e.target.value)} />
          </div>

          <input className="w-full border rounded px-3 py-2" placeholder="Magaca source-ka (tusaale: Shutterstock)" value={form.sourceName} onChange={(e) => update("sourceName", e.target.value)} required />
          <input className="w-full border rounded px-3 py-2" placeholder="Link-ga source-ka (Source URL)" value={form.sourceUrl} onChange={(e) => update("sourceUrl", e.target.value)} required />
          <input className="w-full border rounded px-3 py-2" placeholder="Magaca qoraaga/abuuraha (Author)" value={form.authorName} onChange={(e) => update("authorName", e.target.value)} required />

          <select className="w-full border rounded px-3 py-2" value={form.licenseType} onChange={(e) => update("licenseType", e.target.value)}>
            <option value="own">Aniga ayaa leh (Own)</option>
            <option value="cc0">CC0</option>
            <option value="cc-by">CC-BY</option>
            <option value="royalty-free">Royalty Free</option>
            <option value="extended-commercial">Extended Commercial</option>
          </select>

          <input className="w-full border rounded px-3 py-2" placeholder="Caddeynta license-ka (License Proof URL)" value={form.licenseProofUrl} onChange={(e) => update("licenseProofUrl", e.target.value)} required />

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.commercialUseAllowed} onChange={(e) => update("commercialUseAllowed", e.target.checked)} />
            Ganacsi ahaan waa la isticmaali karaa
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.requiresAttribution} onChange={(e) => update("requiresAttribution", e.target.checked)} />
            Wuxuu u baahan yahay attribution (xigasho)
          </label>

          {message && <p className="text-sm text-slate-700">{message}</p>}

          <div className="flex items-center gap-3">
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg" disabled={loading}>
              {loading ? "Waa la keydinayaa..." : editingId ? "Cusbooneysii Sawirka" : "Keydi Sawirka License-ka Leh"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-200 text-slate-800 px-4 py-2 rounded-lg hover:bg-slate-300"
              >
                Jooji Edit
              </button>
            )}
          </div>
        </form>

        <div className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900 mb-3">Sawirrada Aad Soo Gelisay</h2>
          {listLoading && <p className="text-sm text-slate-600">Waa la soo qaadaya...</p>}
          {!listLoading && myImages.length === 0 && (
            <p className="text-sm text-slate-600">Weli wax sawir ah maadan gelin.</p>
          )}

          {!listLoading && myImages.length > 0 && (
            <div className="space-y-3">
              {myImages.map((img) => (
                <div key={img._id} className="border rounded-lg p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{img.title}</p>
                    <p className="text-sm text-slate-600">
                      Category: {img.category} | Type: {img.assetType} | Tier: {img.tier}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEdit(img)}
                    className="bg-amber-500 text-white px-3 py-2 rounded-lg hover:bg-amber-600"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(img._id)}
                    className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminUpload;
