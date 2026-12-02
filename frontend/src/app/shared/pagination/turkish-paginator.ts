import { MatPaginatorIntl } from '@angular/material/paginator';

export function turkishPaginator(): MatPaginatorIntl {
  const paginator = new MatPaginatorIntl();
  paginator.itemsPerPageLabel = 'Sayfa başına öğe';
  paginator.nextPageLabel = 'Sonraki sayfa';
  paginator.previousPageLabel = 'Önceki sayfa';
  paginator.firstPageLabel = 'İlk sayfa';
  paginator.lastPageLabel = 'Son sayfa';
  paginator.getRangeLabel = (page, pageSize, length) => {
    if (length === 0) {
      return '0 / 0';
    }
    const start = page * pageSize + 1;
    const end = Math.min(start + pageSize - 1, length);
    return `${start}–${end} / ${length}`;
  };
  return paginator;
}
