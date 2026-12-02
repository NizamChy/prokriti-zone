import Image from "next/image";
import Link from "next/link";
import { categoryImage } from "@/lib/catalog";
import { getCategories } from "@/lib/products";

export async function CategoryChips({ active }: { active?: string }) {
  const categories = await getCategories();
  const base = "flex shrink-0 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-[14px] font-medium transition";
  return (
    <nav aria-label="ক্যাটাগরি" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
      <Link
        href="/shop"
        className={`${base} pl-4 ${!active ? "border-gold bg-gold-gradient text-white" : "border-line bg-white hover:border-gold-light"}`}
      >
        সব পণ্য
      </Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/category/${c.slug}`}
          aria-current={active === c.slug ? "page" : undefined}
          className={`${base} ${active === c.slug ? "border-gold bg-gold-gradient text-white" : "border-line bg-white hover:border-gold-light"}`}
        >
          <Image src={categoryImage(c)} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
          {c.nameBn}
        </Link>
      ))}
    </nav>
  );
}
