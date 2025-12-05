import Link from "next/link";
import { ChevronRight } from "lucide-react";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center space-x-2 text-sm text-muted-foreground max-w-2xl">
      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2 min-w-0">
          {index > 0 && <ChevronRight className="h-4 w-4 flex-shrink-0" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-foreground flex-shrink-0">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-foreground truncate max-w-sm" title={item.label}>{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
