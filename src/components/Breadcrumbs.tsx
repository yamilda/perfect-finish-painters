import Link from "next/link";

interface BreadcrumbListItem {
  name: string;
  item: string;
}

const SITE = "https://perfectfinishpainter.com";

// Visible breadcrumb trail drawn from the page's own BreadcrumbList schema items, so the
// trail people see and the one in the schema can't drift apart. The last item is the
// current page (plain text). `dark` is for heroes with a navy background.
export default function Breadcrumbs({ items, dark = false }: { items: BreadcrumbListItem[]; dark?: boolean }) {
  const base = dark ? "text-white/70" : "text-[#64748b]";
  const link = dark ? "hover:text-white transition-colors" : "hover:text-[#2563eb] transition-colors";
  const current = dark ? "text-white font-medium" : "text-[#1e3a5f] font-medium";
  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${base}`}>
      <ol className="flex items-center gap-2">
        {items.map((crumb, i) => {
          const last = i === items.length - 1;
          return (
            <li key={crumb.item} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {last ? (
                <span className={current} aria-current="page">{crumb.name}</span>
              ) : (
                <Link href={crumb.item.slice(SITE.length) || "/"} className={link}>{crumb.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
