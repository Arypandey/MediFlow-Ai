import React from 'react';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => (
  <nav className="flex items-center gap-1 text-sm text-secondaryText mb-6" aria-label="Breadcrumb">
    {items.map((item, i) => (
      <React.Fragment key={i}>
        {i > 0 && <ChevronRight data-testid="breadcrumb-chevron" className="w-4 h-4 mx-1" />}
        {item.href ? (
          <a href={item.href} className="hover:text-blue-600 transition-colors">
            {item.label}
          </a>
        ) : (
          <span className="text-primaryText font-medium">{item.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);
