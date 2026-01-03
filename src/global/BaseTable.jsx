import React, { useMemo, useCallback } from "react";
import { MaterialReactTable, useMaterialReactTable } from "material-react-table";
import Model from "./Model";

const BaseTable = ({
  title,
  tableData = [],
  columns,
  isLoading = false,
  enablePagination = true,
  manualPagination = false,
  pageCount = 0,
  currentPage = 0,
  pageSize = 10,
  onPaginationChange,
  haveEdit = false,
  includeImg = false,
  onEdit,
  initialFormState,
  modalWidth,
  haveChild = false,
  includeColor = false,
  ChildComponent,
  haveJoditEdit = false,
  enableSearch = true,
  searchText = "",
  onSearchChange = null,
  searchPlaceholder = "Search...",
}) => {
  const isApiSearch = typeof onSearchChange === "function";
  
  const enhancedColumns = useMemo(
    () => [
      ...columns,
      ...(haveEdit ? [{
        accessorKey: "actions",
        header: "Actions",
        Cell: ({ row }) => (
          <div>
            <Model
              Id={row.original.id}
              initialFormState={initialFormState}
              initialData={row.original}
              modalTitle={title}
              onEdit={onEdit}
              isEdit={true}
              modalWidth={modalWidth}
              includeImg={includeImg}
              includeColor={includeColor}
              haveJoditEdit={haveJoditEdit}
            />
          </div>
        ),
      }] : [])
    ],
    [columns, haveEdit, title, initialFormState, onEdit, modalWidth, includeImg, includeColor, haveJoditEdit]
  );

  const handleGlobalFilterChange = useCallback((searchValue) => {
    if (isApiSearch) {
      onSearchChange(searchValue || "");
    }
  }, [isApiSearch, onSearchChange]);

  // Build state object conditionally
  const tableState = useMemo(() => {
    const state = { isLoading };
    
    // Only control pagination for manual (server-side) pagination
    if (manualPagination) {
      state.pagination = {
        pageIndex: currentPage,
        pageSize,
      };
    }
    
    // Only control globalFilter for API search
    if (isApiSearch) {
      state.globalFilter = searchText;
    }
    
    return state;
  }, [isLoading, manualPagination, currentPage, pageSize, isApiSearch, searchText]);

  const tableConfig = useMemo(() => ({
    columns: enhancedColumns,
    data: tableData || [],
    
    muiTableBodyCellProps: {
      sx: { fontFamily: "Alexandria, sans-serif", fontSize: "16px" },
    },
    muiTableHeadCellProps: {
      sx: { fontFamily: "Alexandria, sans-serif", fontWeight: "600" },
    },
    
    // Pagination
    enablePagination,
    manualPagination,
    ...(manualPagination && { 
      pageCount,
      rowCount: pageCount * pageSize,
    }),
    
    // For client-side pagination, set initial page size
    initialState: !manualPagination ? {
      pagination: { pageIndex: 0, pageSize },
    } : undefined,
    
    muiPaginationProps: {
      rowsPerPageOptions: [5, 10, 15, 20, 50],
      variant: "outlined",
      showFirstButton: true,
      showLastButton: true,
    },
    paginationDisplayMode: "pages",
    
    // Search
    enableGlobalFilter: enableSearch,
    manualFiltering: isApiSearch,
    
    // State
    state: tableState,
    
    // Callbacks
    ...(manualPagination && onPaginationChange && {
      onPaginationChange: (updater) => onPaginationChange(updater),
    }),
    ...(isApiSearch && { onGlobalFilterChange: handleGlobalFilterChange }),
    
    muiSearchTextFieldProps: {
      placeholder: searchPlaceholder,
      variant: "outlined",
      size: "small",
    },
    
    ...(haveChild && {
      renderDetailPanel: ({ row }) => <ChildComponent mainData={row.original} />,
    }),

  }), [
    enhancedColumns, tableData, enablePagination, manualPagination,
    pageCount, pageSize, tableState, onPaginationChange,
    handleGlobalFilterChange, enableSearch, isApiSearch,
    searchPlaceholder, haveChild, ChildComponent
  ]);

  const table = useMaterialReactTable(tableConfig);

  return (
    <div style={{ 
      width: "100%", 
      overflowX: "auto",
      WebkitOverflowScrolling: "touch"
    }}>
      <MaterialReactTable table={table} />
    </div>
  );
};

export default React.memo(BaseTable);