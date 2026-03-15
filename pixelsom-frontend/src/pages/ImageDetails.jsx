import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FaDownload,
  FaLock,
  FaHeart,
  FaShareAlt,
  FaCopy,
} from "react-icons/fa";

import ImageCard from "../components/ImageCard";

import {
  checkImageAccess,
  downloadImageFile,
  fetchImageById,
  fetchRelatedImages,
  purchaseImage,
} from "../services/imageApi";

import { isAuthenticated } from "../utils/auth";

function ImageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [buying, setBuying] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [message, setMessage] = useState("");
  const [hasAccess, setHasAccess] = useState(false);

  const loggedIn = isAuthenticated();

  const imageId = image?._id || id;
  const isPremium = image?.tier === "premium";
  const isIcon = image?.assetType === "icon";

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const [imageData, relatedData] = await Promise.all([
          fetchImageById(id),
          fetchRelatedImages(id),
        ]);

        setImage(imageData);
        setRelated(relatedData);
      } catch (err) {
        console.log(err);
        setError("Failed to load image details.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  useEffect(() => {
    const verifyAccess = async () => {
      if (!imageId || !isPremium) {
        setHasAccess(true);
        return;
      }

      if (!loggedIn) {
        setHasAccess(false);
        return;
      }

      try {
        const result = await checkImageAccess(imageId);
        setHasAccess(Boolean(result.allowed));
      } catch {
        setHasAccess(false);
      }
    };

    verifyAccess();
  }, [imageId, isPremium, loggedIn]);

  const handlePurchase = async () => {
    if (!loggedIn) {
      navigate("/login");
      return;
    }

    try {
      setBuying(true);
      setMessage("");

      await purchaseImage(imageId);

      setHasAccess(true);
      setMessage("Payment successful. Premium image unlocked.");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Payment failed.");
    } finally {
      setBuying(false);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      setMessage("");

      await downloadImageFile(imageId);
    } catch (err) {
      setMessage(err?.response?.data?.message || "Download failed.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="p-10">Loading image details...</div>;
  }

  if (error || !image) {
    return (
      <div className="p-10">
        <p className="text-red-600">{error || "Image not found"}</p>
        <Link to="/" className="text-purple-600 underline">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen space-y-12">

      {/* IMAGE SECTION */}

      <div className="bg-white rounded-2xl shadow-md overflow-hidden grid md:grid-cols-2">

        <div
          className={`relative group w-full min-h-[320px] ${
            isIcon ? "bg-slate-100 flex items-center justify-center p-10" : ""
          }`}
        >
          <img
            src={image.imageUrl}
            alt={image.title}
            className={
              isIcon
                ? "h-40 w-40 object-contain"
                : "w-full h-full object-cover min-h-[320px] group-hover:scale-105 transition duration-300"
            }
          />

          {/* Hover Icons */}

          <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition">

            <button
              onClick={handleDownload}
              className="bg-white p-2 rounded-lg shadow hover:bg-gray-100"
            >
              <FaDownload size={14} />
            </button>

            <button className="bg-white p-2 rounded-lg shadow hover:bg-gray-100">
              <FaHeart size={14} />
            </button>

            <button className="bg-white p-2 rounded-lg shadow hover:bg-gray-100">
              <FaShareAlt size={14} />
            </button>

            <button
              onClick={() => navigator.clipboard.writeText(window.location.href)}
              className="bg-white p-2 rounded-lg shadow hover:bg-gray-100"
            >
              <FaCopy size={14} />
            </button>

          </div>
        </div>

        {/* DETAILS */}

        <div className="p-8 space-y-5">

          <h1 className="text-3xl font-bold text-slate-900">
            {image.title}
          </h1>

          <p className="text-purple-700 font-medium">
            Category: {image.category}
          </p>

          <p className="text-slate-600">
            Downloads: {image.downloads || 0}
          </p>

          {/* FREE DOWNLOAD */}

          {!isPremium && (
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-3 rounded-xl hover:scale-105 transition disabled:opacity-60"
            >
              <FaDownload />
              {downloading ? "Downloading..." : "Download Image"}
            </button>
          )}

          {/* PREMIUM DOWNLOAD */}

          {isPremium && hasAccess && (
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-3 rounded-xl hover:scale-105 transition disabled:opacity-60"
            >
              <FaDownload />
              {downloading ? "Downloading..." : "Download Premium Image"}
            </button>
          )}

          {/* BUY PREMIUM */}

          {isPremium && !hasAccess && (
            <div className="space-y-4 border border-amber-300 bg-amber-50 p-5 rounded-xl">

              <div className="flex items-center gap-2 text-amber-800 font-semibold">
                <FaLock />
                Premium - ${image.price || 0}
              </div>

              {!loggedIn ? (
                <button
                  onClick={() => navigate("/login")}
                  className="bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800"
                >
                  Login to Buy
                </button>
              ) : (
                <button
                  onClick={handlePurchase}
                  disabled={buying}
                  className="bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 disabled:opacity-60"
                >
                  {buying
                    ? "Processing..."
                    : `Buy Now $${image.price || 0}`}
                </button>
              )}

            </div>
          )}

          {message && (
            <p
              className={`text-sm ${
                message.includes("successful")
                  ? "text-emerald-700"
                  : "text-red-600"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>

      {/* RELATED IMAGES */}

      <div>

        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          Related Images
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-5">

          {related.map((item) => (
            <ImageCard key={item._id || item.id} image={item} />
          ))}

        </div>

      </div>
    </div>
  );
}

export default ImageDetails;