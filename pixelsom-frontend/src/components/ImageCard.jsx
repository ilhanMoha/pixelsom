import { Link } from "react-router-dom";
import { FaShareAlt, FaCopy } from "react-icons/fa";

function ImageCard({ image }) {

  const imageId = image._id || image.id;
  const isPremium = image.tier === "premium";
  const isIcon = image.assetType === "icon";

  return (
    <Link to={`/images/${imageId}`}>
      
      <div className="group bg-white rounded-xl shadow hover:shadow-lg overflow-hidden transition cursor-pointer">

        {/* IMAGE */}
        <div className="relative h-48 w-full overflow-hidden">

          <img
            src={image.imageUrl}
            alt={image.title}
            className={`w-full h-full transition-transform duration-300 group-hover:scale-105 ${
              isIcon ? "object-contain p-6 bg-gray-100" : "object-cover"
            }`}
          />

          {/* FREE / PREMIUM */}
          <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition">
            {isPremium ? (
              <span className="bg-amber-500 text-white text-xs px-2 py-1 rounded">
                Premium
              </span>
            ) : (
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">
                Free
              </span>
            )}
          </div>

          {/* SHARE ICONS */}
          <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition">

            <button
              onClick={(e)=>e.preventDefault()}
              className="bg-white p-2 rounded-lg shadow hover:bg-gray-100"
            >
              <FaShareAlt size={12}/>
            </button>

            <button
              onClick={(e)=>{
                e.preventDefault()
                navigator.clipboard.writeText(
                  window.location.origin + `/images/${imageId}`
                )
              }}
              className="bg-white p-2 rounded-lg shadow hover:bg-gray-100"
            >
              <FaCopy size={12}/>
            </button>

          </div>

        </div>

      </div>

    </Link>
  );
}

export default ImageCard;