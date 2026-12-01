
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCategories } from "../hooks/categories";
import {
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  Sparkles,
  Watch,
  Home,
  Baby,
  Dumbbell,
  BookOpen,
  ShoppingBag,
  Package,
  Tags,
  type LucideIcon,
} from "lucide-react";

const getCategoryIcon = (name: string): LucideIcon => {
  const normalizedName = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

  if (normalizedName.includes("dien thoai")) {
    if (normalizedName.includes("phu kien")) return Headphones;
    return Smartphone;
  }

  if (normalizedName.includes("laptop") || normalizedName.includes("may tinh")) {
    return Laptop;
  }

  if (
    normalizedName.includes("my pham") ||
    normalizedName.includes("lam dep") ||
    normalizedName.includes("cham soc da")
  ) {
    return Sparkles;
  }

  if (
    normalizedName.includes("thoi trang") ||
    normalizedName.includes("quan ao") ||
    normalizedName.includes("giay") ||
    normalizedName.includes("dep")
  ) {
    return Shirt;
  }

  if (
    normalizedName.includes("dong ho") ||
    normalizedName.includes("trang suc")
  ) {
    return Watch;
  }

  if (
    normalizedName.includes("nha cua") ||
    normalizedName.includes("noi that") ||
    normalizedName.includes("gia dung")
  ) {
    return Home;
  }

  if (normalizedName.includes("tre em") || normalizedName.includes("me va be")) {
    return Baby;
  }

  if (
    normalizedName.includes("the thao") ||
    normalizedName.includes("fitness")
  ) {
    return Dumbbell;
  }

  if (
    normalizedName.includes("sach") ||
    normalizedName.includes("van phong pham")
  ) {
    return BookOpen;
  }

  if (
    normalizedName.includes("tui") ||
    normalizedName.includes("balo") ||
    normalizedName.includes("phu kien")
  ) {
    return ShoppingBag;
  }

  if (normalizedName.includes("phu kien")) {
    return Tags;
  }

  return Package;
};

export default function Categories() {
  const { t } = useTranslation("common");
  const { categories, isLoading, isError } = useCategories();

  const [currentIndex, setCurrentIndex] = useState(0);

  // Số danh mục hiển thị theo màn hình
  const visibleCount = 5;

  const maxIndex = Math.max(0, categories.length - visibleCount);

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
    <section className="container mx-auto px-3 sm:px-4 mt-4 sm:mt-6">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">

        {/* Header */}
        <div className="px-3 sm:px-4 py-3 sm:py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-[#e64b35] uppercase font-bold text-xs sm:text-sm tracking-wider">
            {t("categories.title")}
          </h2>

          <Link
            to="/products"
            className="flex items-center gap-1 text-orange-500 hover:text-orange-600 text-xs font-medium transition-colors"
          >
            {t("categories.viewAll")}
            <ChevronRight size={14} />
          </Link>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-5 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="border-r border-gray-50 p-3 flex flex-col items-center gap-2"
              >
                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-gray-200" />
                <div className="h-3 bg-gray-200 rounded w-14" />
              </div>
            ))}
          </div>
        )}

        {/* Error / Empty */}
        {!isLoading && (isError || categories.length === 0) && (
          <div className="py-8 text-center text-gray-400 text-xs sm:text-sm">
            {isError
              ? t("categories.loadError")
              : t("categories.empty")}
          </div>
        )}

        {/* Category Carousel */}
        {!isLoading && !isError && categories.length > 0 && (
          <div className="relative group">

            {/* Previous Button */}
            {currentIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label={t("categories.prevAria")}
                className="
                  absolute left-2 top-1/2 -translate-y-1/2 z-10
                  w-8 h-8 sm:w-10 sm:h-10
                  rounded-full
                  bg-white
                  shadow-md
                  border border-gray-100
                  flex items-center justify-center
                  text-gray-600
                  hover:text-orange-500
                  hover:bg-orange-50
                  transition-all
                "
              >
                <ChevronLeft size={20} />
              </button>
            )}

            {/* Next Button */}
            {currentIndex < maxIndex && (
              <button
                type="button"
                onClick={handleNext}
                aria-label={t("categories.nextAria")}
                className="
                  absolute right-2 top-1/2 -translate-y-1/2 z-10
                  w-8 h-8 sm:w-10 sm:h-10
                  rounded-full
                  bg-white
                  shadow-md
                  border border-gray-100
                  flex items-center justify-center
                  text-gray-600
                  hover:text-orange-500
                  hover:bg-orange-50
                  transition-all
                "
              >
                <ChevronRight size={20} />
              </button>
            )}

            {/* Categories */}
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-300 ease-in-out"
                style={{
                  transform: `translateX(-${currentIndex * (100 / visibleCount)}%)`,
                }}
              >
                {categories.map((category) => {
                  const CategoryIcon = getCategoryIcon(category.name);

                  return (
                    <Link
                      key={category._id}
                      to={`/category/${category.slug}`}
                      className="
                        flex-none
                        w-1/5
                        border-r border-gray-50
                        border-b
                        p-2 sm:p-3 lg:p-4
                        flex flex-col
                        items-center
                        justify-start
                        gap-2
                        cursor-pointer
                        hover:bg-orange-50/30
                        transition-colors
                        group/item
                      "
                    >
                      {/* Category Icon */}
                      <div
                        className="
                          w-11 h-11
                          sm:w-14 sm:h-14
                          md:w-16 md:h-16
                          lg:w-20 lg:h-20
                          rounded-2xl
                          bg-[#FFF1ED]
                          border border-orange-100
                          flex items-center justify-center
                          shrink-0
                          shadow-sm
                          transition-all duration-300 ease-out
                          group-hover/item:bg-[#F04B35]
                          group-hover/item:border-[#F04B35]
                          group-hover/item:shadow-md
                          group-hover/item:scale-105
                        "
                      >
                        <CategoryIcon
                          size={20}
                          strokeWidth={1.7}
                          className="
                            text-[#F04B35]
                            transition-colors duration-300
                            group-hover/item:text-white
                            sm:w-5 sm:h-5
                            lg:w-6 lg:h-6
                          "
                        />
                      </div>

                      {/* Name */}
                      <span
                        className="
                          w-full
                          text-[9px]
                          sm:text-[10px]
                          md:text-xs
                          lg:text-[13px]
                          font-medium
                          text-center
                          text-gray-700
                          leading-tight
                          line-clamp-2
                          min-h-[24px]
                          sm:min-h-[32px]
                          flex items-center justify-center
                          break-words
                          transition-colors duration-200
                          group-hover/item:text-[#e64b35]
                        "
                      >
                        {category.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
