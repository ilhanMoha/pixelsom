const router = require("express").Router();
const Image = require("../models/Image");
const defaultImages = require("../data/defaultImages");
const { authOptional, authRequired, adminRequired } = require("../middleware/authMiddleware");

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const slugify = (value = "image") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "image";

const extensionFromType = (contentType = "") => {
  if (contentType.includes("jpeg")) return "jpg";
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  if (contentType.includes("svg")) return "svg";
  return "jpg";
};

const normalizeText = (value = "") => String(value).toLowerCase().trim();

const scoreImage = (image, terms = []) => {
  const title = normalizeText(image.title);
  const category = normalizeText(image.category);
  const assetType = normalizeText(image.assetType);
  const tags = Array.isArray(image.tags) ? image.tags.map((t) => normalizeText(t)) : [];
  const sourceName = normalizeText(image.sourceName);
  const authorName = normalizeText(image.authorName);
  let score = 0;

  for (const term of terms) {
    const t = normalizeText(term);
    if (!t) continue;

    if (title === t) score += 120;
    if (title.startsWith(t)) score += 80;
    if (title.includes(t)) score += 40;

    if (tags.some((tag) => tag === t)) score += 60;
    if (tags.some((tag) => tag.includes(t))) score += 24;

    if (category === t) score += 36;
    if (category.includes(t)) score += 18;

    if (assetType === t) score += 42;
    if (sourceName.includes(t)) score += 12;
    if (authorName.includes(t)) score += 10;
  }

  score += Math.min(Number(image.downloads || 0), 20) * 0.1;
  return score;
};

const hasPremiumAccess = (image, userId = "") => {
  if (image.tier !== "premium") return true;
  if (!userId) return false;
  return (image.purchasedBy || []).some((id) => id.toString() === userId);
};

const normalizeTitle = (value = "") =>
  String(value)
    .trim()
    .replace(/\s+/g, " ");

const normalizeCategory = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

const normalizeTags = (value = []) =>
  (Array.isArray(value) ? value : String(value || "").split(","))
    .map((item) => String(item).trim())
    .filter(Boolean);

const normalizeImagePayload = (payload = {}, userId) => ({
  ...payload,
  title: normalizeTitle(payload.title),
  category: normalizeCategory(payload.category),
  assetType: ["image", "icon", "vector"].includes(String(payload.assetType || "").toLowerCase())
    ? String(payload.assetType).toLowerCase()
    : "image",
  uploadedBy: userId,
  isApproved: true,
  commercialUseAllowed: payload.commercialUseAllowed !== false,
  tags: normalizeTags(payload.tags),
  price: payload.tier === "premium" ? Number(payload.price || 0) : 0,
});

async function ensureSeeded() {
  const count = await Image.countDocuments();
  if (count === 0 && defaultImages.length) {
    await Image.insertMany(defaultImages);
  }
}

router.get("/", async (req, res) => {
  try {
    await ensureSeeded();

    const { q = "", category, tier, type } = req.query;
    const limit = Math.min(Number(req.query.limit) || 60, 100);
    const query = { isApproved: true, commercialUseAllowed: true };
    const rawTerms = String(q).trim().split(/\s+/).filter(Boolean);
    const loweredTerms = rawTerms.map((term) => term.toLowerCase());
    const allowedTypes = ["image", "icon", "vector"];
    const normalizedType = allowedTypes.includes(String(type || "").toLowerCase())
      ? String(type).toLowerCase()
      : "";

    if (rawTerms.length) {
      query.$and = rawTerms.map((term) => {
        const termRegex = new RegExp(escapeRegex(term), "i");
        return {
          $or: [
            { title: termRegex },
            { category: termRegex },
            { tags: termRegex },
            { sourceName: termRegex },
            { authorName: termRegex },
            { assetType: termRegex },
          ],
        };
      });
    }

    if (category) {
      query.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    }

    if (tier === "free" || tier === "premium") {
      query.tier = tier;
    }

    if (normalizedType) {
      query.assetType = normalizedType;
    } else if (loweredTerms.includes("icon") || loweredTerms.includes("icons")) {
      query.assetType = "icon";
    } else if (loweredTerms.includes("vector") || loweredTerms.includes("vectors")) {
      query.assetType = "vector";
    }

    let images = await Image.find(query).sort({ createdAt: -1 }).limit(Math.max(limit, 120));

    if (rawTerms.length) {
      images = images
        .map((img) => ({ img, _score: scoreImage(img, rawTerms) }))
        .sort((a, b) => b._score - a._score || b.img.createdAt - a.img.createdAt)
        .map((entry) => entry.img);
    }

    images = images.slice(0, limit);
    res.json(images);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch images", error: error.message });
  }
});

router.get("/:id/related", async (req, res) => {
  try {
    const current = await Image.findOne({ _id: req.params.id, isApproved: true, commercialUseAllowed: true });
    if (!current) {
      return res.status(404).json({ message: "Image not found" });
    }

    let related = await Image.find({
      _id: { $ne: current._id },
      category: current.category,
      isApproved: true,
      commercialUseAllowed: true,
    })
      .sort({ downloads: -1 })
      .limit(6);

    if (related.length < 6) {
      const extra = await Image.find({
        _id: { $nin: [current._id, ...related.map((item) => item._id)] },
        isApproved: true,
        commercialUseAllowed: true,
      })
        .sort({ createdAt: -1 })
        .limit(6 - related.length);
      related = [...related, ...extra];
    }

    res.json(related);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch related images", error: error.message });
  }
});

router.get("/:id/access", authOptional, async (req, res) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, isApproved: true, commercialUseAllowed: true });
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    const userId = req.user?.id || "";
    const allowed = hasPremiumAccess(image, userId);
    return res.json({ allowed, tier: image.tier });
  } catch (error) {
    return res.status(500).json({ message: "Failed to verify access", error: error.message });
  }
});

router.post("/:id/purchase", authRequired, async (req, res) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, isApproved: true, commercialUseAllowed: true });
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    if (image.tier !== "premium") {
      return res.json({ message: "This image is already free", unlocked: true, imageId: image._id });
    }

    if (!hasPremiumAccess(image, req.user.id)) {
      image.purchasedBy.push(req.user.id);
      await image.save();
    }

    return res.json({ message: "Payment successful. Premium image unlocked.", unlocked: true, imageId: image._id });
  } catch (error) {
    return res.status(500).json({ message: "Failed to process purchase", error: error.message });
  }
});

router.get("/:id/download-file", authOptional, async (req, res) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, isApproved: true, commercialUseAllowed: true });
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    if (!hasPremiumAccess(image, req.user?.id || "")) {
      return res.status(402).json({ message: "Premium image. Payment required." });
    }

    const response = await fetch(image.imageUrl);
    if (!response.ok) {
      return res.status(502).json({ message: "Failed to download source image" });
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const ext = extensionFromType(contentType);
    const fileName = `${slugify(image.title)}.${ext}`;
    const buffer = Buffer.from(await response.arrayBuffer());

    image.downloads += 1;
    await image.save();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    return res.send(buffer);
  } catch (error) {
    return res.status(500).json({ message: "Failed to download file", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, isApproved: true, commercialUseAllowed: true });
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    res.json(image);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch image", error: error.message });
  }
});

router.get("/mine/list", authRequired, adminRequired, async (req, res) => {
  try {
    const myImages = await Image.find({ uploadedBy: req.user.id }).sort({ createdAt: -1 });
    return res.json(myImages);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch your uploaded images", error: error.message });
  }
});

router.post("/", authRequired, adminRequired, async (req, res) => {
  try {
    const payload = req.body || {};

    if (!payload.title || !payload.category || !payload.imageUrl) {
      return res.status(400).json({ message: "title, category, imageUrl are required" });
    }

    if (!payload.sourceName || !payload.sourceUrl || !payload.authorName) {
      return res.status(400).json({ message: "sourceName, sourceUrl, authorName are required" });
    }

    if (!payload.licenseType || !payload.licenseProofUrl) {
      return res.status(400).json({ message: "licenseType and licenseProofUrl are required" });
    }

    const newImage = new Image(normalizeImagePayload(payload, req.user.id));

    await newImage.save();
    res.status(201).json(newImage);
  } catch (error) {
    res.status(400).json({ message: "Failed to create licensed image", error: error.message });
  }
});

router.put("/:id", authRequired, adminRequired, async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    if (image.uploadedBy?.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden: waxaad edit-gareyn kartaa kaliya sawirrada aad adigu gelisay" });
    }

    const payload = req.body || {};
    if (!payload.title || !payload.category || !payload.imageUrl) {
      return res.status(400).json({ message: "title, category, imageUrl are required" });
    }

    if (!payload.sourceName || !payload.sourceUrl || !payload.authorName) {
      return res.status(400).json({ message: "sourceName, sourceUrl, authorName are required" });
    }

    if (!payload.licenseType || !payload.licenseProofUrl) {
      return res.status(400).json({ message: "licenseType and licenseProofUrl are required" });
    }

    const normalized = normalizeImagePayload(payload, req.user.id);
    Object.assign(image, normalized);
    await image.save();

    return res.json(image);
  } catch (error) {
    return res.status(400).json({ message: "Failed to update image", error: error.message });
  }
});

router.delete("/:id", authRequired, adminRequired, async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    if (image.uploadedBy?.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden: waxaad tirtiri kartaa kaliya sawirrada aad adigu gelisay" });
    }

    await image.deleteOne();
    return res.json({ message: "Image deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete image", error: error.message });
  }
});

module.exports = router;
