import { useEffect, useMemo, useState } from "react";
import ImageCard from "../components/ImageCard";
import { fetchImages } from "../services/imageApi";

function Categories() {
  const [images, setImages] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadImages = async () => {
      try {
        setLoading(true);
        const data = await fetchImages();
        setImages(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadImages();
  }, []);

  const categories = useMemo(() => {
    const list = Array.from(new Set(images.map((img) => img.category))).sort();
    return ["All", ...list];
  }, [images]);

  const visibleImages = useMemo(() => {
    if (selectedCategory === "All") return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  return (
    <div className="p-10 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold mb-6 text-purple-600">Categories</h2>

      <div className="flex flex-wrap gap-3 mb-8">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg border ${
              selectedCategory === category
                ? "bg-purple-600 text-white border-purple-600"
                : "bg-white text-slate-700 border-slate-300"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-600">Loading categories...</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-4">
          {visibleImages.map((img) => (
            <ImageCard key={img._id || img.id} image={img} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Categories;
