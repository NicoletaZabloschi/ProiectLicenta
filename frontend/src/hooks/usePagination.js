// Pagination logic hook
import { useState, useMemo } from "react";

export const usePagination = (items = [], perPage = 10) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(items.length / perPage);

  const paginated = useMemo(() => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, page, perPage]);

  return {
    page,
    totalPages,
    setPage,
    paginated,
  };
};