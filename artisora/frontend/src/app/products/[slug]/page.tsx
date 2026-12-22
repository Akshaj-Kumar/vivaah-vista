"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Star,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  ThumbsUp,
  Box,
  Image as ImageIcon,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { MarketplaceShell } from "@/components/layout/MarketplaceShell";
import { Product3DViewer } from "@/components/three/Product3DViewer";
import { ProductCard, ProductCardItem } from "@/components/products/ProductCard";
import { LoadingScreen } from "@/components/motion/LoadingScreen";
import { useAppStore } from "@/store/useAppStore";
import { api, resolveImageUrl, extractErrorMessage } from "@/lib/api";
import { formatMoney, formatLocalDate } from "@/lib/formatters";

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const queryClient = useQueryClient();
  const { currency, countryCode, language, user, wishlistIds, setWishlistIds, setCartCount, setCartOpen } =
    useAppStore();

  const [viewTab, setViewTab] = useState<"gallery" | "3d">("gallery");
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [customizationNote, setCustomizationNote] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");

  const [questionText, setQuestionText] = useState("");
  const [questionStatus, setQuestionStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["product-detail", slug, currency],
    queryFn: async () => (await api.get(`/products/${slug}?currency=${currency}`)).data.data,
  });

  const product = data?.product;

  useEffect(() => {
    if (product?.availableSizes?.length && !selectedSize) {
      setSelectedSize(product.availableSizes[0]);
    }
    if (product?._id && user) {
      api.post(`/customer/recently-viewed/${product._id}`).catch(() => {});
    }
  }, [product, user, selectedSize]);

  if (isLoading) {
    return (
      <MarketplaceShell>
        <LoadingScreen label="Loading Handcrafted Masterpiece..." />
      </MarketplaceShell>
    );
  }

  if (!product) {
    return (
      <MarketplaceShell>
        <div className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl text-[#1F1B18]">Creation Not Found</h1>
          <Link href="/shop" className="mt-4 inline-block rounded-full bg-[#1F1B18] px-6 py-2.5 text-xs text-[#FAF7F2]">
            Return to Shop
          </Link>
        </div>
      </MarketplaceShell>
    );
  }

  const isWishlisted = wishlistIds.includes(product._id);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const res = await api.post("/cart/items", {
        productId: product._id,
        quantity,
        selectedSize: selectedSize || product.availableSizes?.[0],
        selectedColor: product.color,
        customizationNote,
        currency,
        country: countryCode,
      });
      if (res.data?.data) {
        setCartCount(res.data.data.itemCount || 0);
        setCartOpen(true);
      }
    } finally {
      setAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    const res = await api.post("/wishlist/toggle", { productId: product._id });
    if (res.data?.data?.productIds) setWishlistIds(res.data.data.productIds);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewStatus("");
    try {
      await api.post("/reviews", {
        productId: product._id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviewTitle("");
      setReviewComment("");
      setReviewStatus("Thank you! Your review has been published.");
      queryClient.invalidateQueries({ queryKey: ["product-detail", slug, currency] });
    } catch (err) {
      setReviewStatus(extractErrorMessage(err, "Please sign in to submit a review."));
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuestionStatus("");
    try {
      await api.post(`/products/${product.slug}/questions`, { question: questionText });
      setQuestionText("");
      setQuestionStatus("Question submitted to the artisan workshop.");
      queryClient.invalidateQueries({ queryKey: ["product-detail", slug, currency] });
    } catch (err) {
      setQuestionStatus(extractErrorMessage(err, "Please sign in to ask a question."));
    }
  };

  const handleHelpful = async (reviewId: string) => {
    try {
      await api.post(`/reviews/${reviewId}/helpful`);
      queryClient.invalidateQueries({ queryKey: ["product-detail", slug, currency] });
    } catch {
      // requires login
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images,
    description: product.description,
    brand: { "@type": "Brand", name: data.seller?.shopName || product.artisanName },
    offers: {
      "@type": "Offer",
      priceCurrency: product.pricing.displayCurrency,
      price: product.pricing.convertedAmount,
      availability: product.stockQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.ratingAverage,
      reviewCount: product.ratingCount || 1,
    },
  };

  return (
    <MarketplaceShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#5E554D]">
          <Link href="/" className="hover:text-[#1F1B18]">Home</Link>
          <span>/</span>
          <Link href={`/categories/${product.categorySlug}`} className="hover:text-[#1F1B18]">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="font-medium text-[#1F1B18]">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Gallery & Real 3D/360° Interactive Studio */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <div className="inline-flex rounded-full border border-[#D8C8B4] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setViewTab("gallery")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    viewTab === "gallery" ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D]"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Studio Photos
                </button>
                <button
                  type="button"
                  onClick={() => setViewTab("3d")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    viewTab === "3d" ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D]"
                  }`}
                >
                  <Box className="h-3.5 w-3.5" /> 3D & 360° Viewer
                </button>
              </div>
              <span className="text-[11px] font-medium text-[#7A5230]">
                {product.isSeedDemo ? "Curated Heritage Showcase" : "Verified Commercial Listing"}
              </span>
            </div>

            {viewTab === "3d" ? (
              <Product3DViewer
                title={product.title}
                preset={product.model3dPreset}
                colors={product.model3dColors}
                model3dUrl={product.model3dUrl}
                images360={product.images360?.length ? product.images360 : product.images}
              />
            ) : (
              <div>
                <div className="group relative aspect-[4/3.6] overflow-hidden rounded-3xl border border-[#E8DFD1] bg-[#F4EFE6]">
                  <img
                    src={resolveImageUrl(product.images?.[activeImage] || product.images?.[0])}
                    alt={product.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <button
                    type="button"
                    onClick={() => setViewTab("3d")}
                    className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-[#1F1B18]/85 px-4 py-2 text-xs font-semibold text-[#FAF7F2] backdrop-blur-md transition hover:bg-[#7A5230]"
                  >
                    <Box className="h-4 w-4 text-[#B8863B]" /> Inspect in 3D / 360°
                  </button>
                </div>

                {product.images?.length > 1 && (
                  <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                    {product.images.map((img: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImage(idx)}
                        className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                          activeImage === idx ? "border-[#7A5230]" : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img src={resolveImageUrl(img)} alt={`${product.title} ${idx + 1}`} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Purchase Panel & Artisan Provenance */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 shadow-xs sm:p-7">
              <div className="flex items-center justify-between text-xs">
                <Link href={`/countries/${product.countryOfOrigin}`} className="font-semibold uppercase tracking-wider text-[#7A5230] hover:underline">
                  Handcrafted in {product.countryName}
                </Link>
                <span className="flex items-center gap-1 font-semibold text-[#1F1B18]">
                  <Star className="h-4 w-4 fill-[#B8863B] text-[#B8863B]" />
                  {product.ratingAverage} ({product.ratingCount} reviews)
                </span>
              </div>

              <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#1F1B18]">
                {product.title}
              </h1>

              {data.artisan && (
                <Link
                  href={`/artisans/${data.artisan.slug}`}
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F4EFE6] px-3 py-1.5 text-xs font-medium text-[#1F1B18] hover:bg-[#E8DFD1]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#B8863B]" />
                  Crafted by <strong>{data.artisan.name}</strong> • {data.seller?.shopName}
                </Link>
              )}

              {/* Multi-Currency Transparent Pricing */}
              <div className="mt-5 rounded-2xl bg-[#FAF7F2] p-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-3xl font-bold text-[#1F1B18]">
                    {formatMoney(product.pricing.convertedAmount, product.pricing.displayCurrency, language)}
                  </span>
                  {product.pricing.convertedOriginalAmount > product.pricing.convertedAmount && (
                    <span className="text-sm text-[#5E554D] line-through">
                      {formatMoney(product.pricing.convertedOriginalAmount, product.pricing.displayCurrency, language)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-[#5E554D]">
                  Artisan native price:{" "}
                  <strong>
                    {formatMoney(
                      product.pricing.originalDiscountAmount || product.pricing.originalAmount,
                      product.pricing.originalCurrency
                    )}
                  </strong>{" "}
                  • Rate: 1 {product.pricing.originalCurrency} = {product.pricing.exchangeRate}{" "}
                  {product.pricing.displayCurrency}
                </p>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#5E554D]">{product.description}</p>

              {/* Variants & Customization */}
              {product.availableSizes?.length > 0 && (
                <div className="mt-5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#1F1B18]">Edition / Size</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.availableSizes.map((sz: string) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          selectedSize === sz
                            ? "border-[#1F1B18] bg-[#1F1B18] text-[#FAF7F2]"
                            : "border-[#D8C8B4] bg-white text-[#1F1B18] hover:border-[#7A5230]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#1F1B18]">
                  Customization / Gift Note (Optional)
                </label>
                <input
                  type="text"
                  value={customizationNote}
                  onChange={(e) => setCustomizationNote(e.target.value)}
                  placeholder="Engraving, custom dimensions, or gift message..."
                  className="mt-1.5 w-full rounded-xl border border-[#D8C8B4] px-3.5 py-2 text-xs"
                />
              </div>

              {/* Quantity + Add to Bag */}
              <div className="mt-6 flex items-center gap-3">
                <div className="flex items-center rounded-full border border-[#D8C8B4] px-3 py-2">
                  <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-2 text-sm">
                    -
                  </button>
                  <span className="min-w-6 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    className="px-2 text-sm"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stockQuantity < 1 || adding}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F1B18] py-3.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] transition hover:bg-[#7A5230] disabled:opacity-60"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {product.stockQuantity < 1 ? "Sold Out" : adding ? "Adding..." : "Add to Collector Bag"}
                </button>

                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label="Toggle wishlist"
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
                    isWishlisted
                      ? "border-[#7A5230] bg-[#7A5230] text-[#FAF7F2]"
                      : "border-[#D8C8B4] text-[#1F1B18] hover:border-[#7A5230]"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Specifications */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E8DFD1] pt-5 text-xs">
                <div>
                  <span className="text-[#5E554D]">Material</span>
                  <p className="font-semibold text-[#1F1B18]">{product.material}</p>
                </div>
                <div>
                  <span className="text-[#5E554D]">Technique</span>
                  <p className="font-semibold text-[#1F1B18]">{product.craftingTechnique}</p>
                </div>
                <div>
                  <span className="text-[#5E554D]">Dimensions</span>
                  <p className="font-semibold text-[#1F1B18]">{product.dimensions}</p>
                </div>
                <div>
                  <span className="text-[#5E554D]">Atelier Lead Time</span>
                  <p className="font-semibold text-[#1F1B18]">{product.productionTimeDays} business days</p>
                </div>
              </div>

              <div className="mt-5 space-y-2 rounded-2xl bg-[#F4EFE6] p-4 text-xs text-[#5E554D]">
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#7A5230]" />
                  Estimated international delivery: {product.estimatedDeliveryDays?.min || 4}–
                  {product.estimatedDeliveryDays?.max || 10} business days ({product.weightKg} kg)
                </p>
                <p className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-[#7A5230]" />
                  {product.returnPolicy}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews & Q&A */}
        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-3xl font-semibold text-[#1F1B18]">
              Collector Reviews ({data.reviews?.length || 0})
            </h2>
            <div className="mt-5 space-y-4">
              {(data.reviews || []).map((rev: any) => (
                <div key={rev._id} className="rounded-2xl border border-[#E8DFD1] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#1F1B18]">{rev.reviewerName}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8DFD1] px-2 py-0.5 text-[10px] font-semibold text-[#5C3D24]">
                          <CheckCircle2 className="h-3 w-3" /> Verified Acquisition
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#5E554D]">{formatLocalDate(rev.createdAt, language)}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[#B8863B]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <h4 className="mt-2 font-serif text-lg font-semibold text-[#1F1B18]">{rev.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E554D]">{rev.comment}</p>
                  <button
                    type="button"
                    onClick={() => handleHelpful(rev._id)}
                    className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7A5230] hover:underline"
                  >
                    <ThumbsUp className="h-3 w-3" /> Helpful ({rev.helpfulCount})
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleReviewSubmit} className="mt-6 rounded-2xl border border-[#D8C8B4] bg-white p-5">
              <h3 className="font-serif text-xl font-semibold text-[#1F1B18]">Write a Collector Review</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
                >
                  <option value={5}>5 Stars — Extraordinary</option>
                  <option value={4}>4 Stars — Fine Craftsmanship</option>
                  <option value={3}>3 Stars — Good</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Needs Attention</option>
                </select>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Review headline"
                  className="rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
                />
              </div>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your impression of the materials, finish, and packaging..."
                className="mt-3 w-full rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
              />
              {reviewStatus && <p className="mt-2 text-xs text-[#7A5230]">{reviewStatus}</p>}
              <button type="submit" className="mt-3 rounded-full bg-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#FAF7F2]">
                Submit Review
              </button>
            </form>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl font-semibold text-[#1F1B18]">Artisan Q&A</h2>
            <div className="mt-5 space-y-3">
              {(data.questions || []).map((q: any) => (
                <div key={q._id} className="rounded-2xl border border-[#E8DFD1] bg-white p-4 text-xs">
                  <p className="font-semibold text-[#1F1B18]">Q: {q.question}</p>
                  {q.answer ? (
                    <p className="mt-2 text-[#5E554D]">
                      <strong className="text-[#7A5230]">{q.answeredBy}:</strong> {q.answer}
                    </p>
                  ) : (
                    <p className="mt-2 italic text-[#8E8275]">Awaiting artisan response</p>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleQuestionSubmit} className="mt-5 rounded-2xl border border-[#D8C8B4] bg-white p-5">
              <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#1F1B18]">
                <MessageSquare className="h-4 w-4 text-[#7A5230]" /> Ask the Artisan
              </h3>
              <textarea
                required
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Ask about custom dimensions, care instructions, or provenance..."
                className="mt-3 w-full rounded-xl border border-[#D8C8B4] px-3 py-2 text-xs"
              />
              {questionStatus && <p className="mt-2 text-xs text-[#7A5230]">{questionStatus}</p>}
              <button type="submit" className="mt-3 rounded-full border border-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#1F1B18] hover:bg-[#EFE9DF]">
                Send Question
              </button>
            </form>
          </div>
        </div>

        {/* Related Products */}
        {data.relatedProducts?.length > 0 && (
          <div className="mt-16 border-t border-[#E8DFD1] pt-12">
            <h2 className="font-serif text-3xl font-semibold text-[#1F1B18]">Similar Handcrafted Works</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.relatedProducts.slice(0, 4).map((p: ProductCardItem) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </MarketplaceShell>
  );
}
