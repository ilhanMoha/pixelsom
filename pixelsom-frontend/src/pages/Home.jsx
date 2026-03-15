import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import ImageCard from "../components/ImageCard";
import { fetchImages } from "../services/imageApi";

function Home() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("all");
  const [assetType, setAssetType] = useState("all");
  const vectorDenseLayout = assetType === "vector";

  useEffect(() => {
    const loadImages = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          q: search || undefined,
          tier: tier === "all" ? undefined : tier,
          type: assetType === "all" ? undefined : assetType,
          limit: 72,
        };

        const data = await fetchImages(params);
        setImages(data);
      } catch (err) {
        setError("Failed to load images from backend.");
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(loadImages, 250);
    return () => clearTimeout(timeout);
  }, [search, tier, assetType]);

  return (
    <div>
      <div className="text-center py-16 bg-gradient-to-r from-purple-600 to-purple-800 text-white px-4">
        <h2 className="text-4xl font-bold">Download Free Design Resources</h2>
        <p className="mt-3">Licensed images for commercial use</p>

        <div className="max-w-xl mx-auto mt-6 relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search images..."
            className="w-full pl-12 pr-4 py-3 rounded-xl text-black bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => setTier("all")}
            className={`px-4 py-2 rounded-lg ${tier === "all" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            All
          </button>
          <button
            onClick={() => setTier("free")}
            className={`px-4 py-2 rounded-lg ${tier === "free" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            Free
          </button>
          <button
            onClick={() => setTier("premium")}
            className={`px-4 py-2 rounded-lg ${tier === "premium" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            Premium
          </button>
        </div>

        <div className="mt-3 flex justify-center gap-3">
          <button
            onClick={() => setAssetType("all")}
            className={`px-4 py-2 rounded-lg ${assetType === "all" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            All Types
          </button>
          <button
            onClick={() => setAssetType("image")}
            className={`px-4 py-2 rounded-lg ${assetType === "image" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            Images
          </button>
          <button
            onClick={() => setAssetType("icon")}
            className={`px-4 py-2 rounded-lg ${assetType === "icon" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            Icons
          </button>
          <button
            onClick={() => setAssetType("vector")}
            className={`px-4 py-2 rounded-lg ${assetType === "vector" ? "bg-white text-purple-700" : "bg-purple-500"}`}
          >
            Vectors
          </button>
        </div>
      </div>

      <div className="p-10 bg-gray-50 min-h-screen">
        {loading && <p className="text-center text-slate-600">Loading images...</p>}
        {error && <p className="text-center text-red-600">{error}</p>}

        {!loading && !error && images.length === 0 && (
          <p className="text-center text-slate-600">
            No licensed images yet. Add images from Admin Upload.
          </p>
        )}

        {!loading && !error && images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-5">
            {images.map((img) => (
              <ImageCard key={img._id || img.id} image={img} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
