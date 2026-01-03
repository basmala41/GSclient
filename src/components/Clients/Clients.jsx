import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import BaseTable from '../../global/BaseTable';
import { useClients } from '../../hooks';
import Button from "@mui/material/Button";

const Clients = () => {
  const { data: clients, error, isLoading, isAuthenticated, mutate } = useClients();

  const columns = useMemo(() => [
    { accessorKey: 'custCode', header: "Code", size: 80 },
    { accessorKey: 'custName', header: "Client Name", size: 150 },
    { accessorKey: 'addres', header: "Address", size: 150 },
    { accessorKey: 'custDate', header: "Date", size: 100 },
    { accessorKey: 'teleNo', header: "Phone", size: 120 },
    { accessorKey: 'archiveFileNo', header: "Archive No", size: 100 },
    { accessorKey: 'contactPerson', header: "Contact", size: 120 },
    {
      accessorKey: 'actions',
      header: 'Actions',
      columnDefType: "display",
      size: 100,
      Cell: ({ row }) => (
        <Link to={`/Clients/${row.original.custCode}/branches`}>
          <Button size="small" variant="contained">
            Branches
          </Button>
        </Link>
      ),
    },
  ], []);

  if (!isAuthenticated) return <div>No authentication token available</div>;
  if (error) return (
    <div>
      <div>❌ Error: {error.message}</div>
      <button onClick={() => mutate()}>Retry</button>
    </div>
  );

  return (
    <div style={{ padding: '16px' }}>
      <BaseTable
        title="Clients"
        tableData={clients}
        columns={columns}
        isLoading={isLoading}
        enablePagination
        enableSearch
      />
    </div>
  );
};

export default Clients;