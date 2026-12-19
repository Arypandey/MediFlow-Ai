import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Table } from '@/components/Table';

interface TestItem {
  id: number;
  name: string;
  status: string;
}

describe('Table', () => {
  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Name' },
    { key: 'status', header: 'Status' },
  ];

  const data: TestItem[] = [
    { id: 1, name: 'Alice', status: 'Active' },
    { id: 2, name: 'Bob', status: 'Inactive' },
  ];

  it('renders loading state', () => {
    render(<Table columns={columns} data={[]} loading />);
    expect(screen.queryByText('No data available')).not.toBeInTheDocument();
    expect(screen.getByTestId('table-loading')).toBeInTheDocument();
  });

  it('renders empty state when no data', () => {
    render(<Table columns={columns} data={[]} />);
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('renders column headers and data rows', () => {
    render(<Table columns={columns} data={data} />);
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('uses custom render function for column', () => {
    const customColumns = [
      { key: 'name', header: 'Name', render: (item: TestItem) => <span data-testid={`name-${item.id}`}>{item.name.toUpperCase()}</span> },
    ];
    render(<Table columns={customColumns} data={data} />);
    expect(screen.getByTestId('name-1')).toHaveTextContent('ALICE');
  });

  it('calls onSort when clicking sortable column header', () => {
    const onSort = vi.fn();
    const sortableColumns = [{ ...columns[0], sortable: true }, columns[1], columns[2]];
    render(<Table columns={sortableColumns} data={data} onSort={onSort} />);
    fireEvent.click(screen.getByText('ID'));
    expect(onSort).toHaveBeenCalledWith('id', expect.any(String));
  });

  it('renders row actions when provided', () => {
    const rowActions = (item: TestItem) => <button data-testid={`action-${item.id}`}>Action</button>;
    render(<Table columns={columns} data={data} rowActions={rowActions} />);
    expect(screen.getByTestId('action-1')).toBeInTheDocument();
    expect(screen.getByTestId('action-2')).toBeInTheDocument();
  });

  it('applies density padding classes', () => {
    render(<Table columns={columns} data={data} density="compact" />);
    expect(screen.getByText('Alice').closest('td')).toHaveClass('px-3');
  });

  it('renders object cells as readable values instead of [object Object]', () => {
    const objectColumns = [
      { key: 'patientId', header: 'Patient' },
      { key: 'userId', header: 'User' },
      { key: 'doctorId', header: 'Doctor' },
    ];
    const objectData = [
      { patientId: { patientId: 'P001' }, userId: { name: 'Alice Smith' }, doctorId: { doctorId: 'D001' } },
      { patientId: { patientId: 'P002' }, userId: { name: 'Bob Jones' }, doctorId: { doctorId: 'D002' } },
    ];
    render(<Table columns={objectColumns} data={objectData} />);
    expect(screen.getByText('P001')).toBeInTheDocument();
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    expect(screen.getByText('D001')).toBeInTheDocument();
    expect(screen.getByText('P002')).toBeInTheDocument();
    expect(screen.getByText('Bob Jones')).toBeInTheDocument();
    expect(screen.getByText('D002')).toBeInTheDocument();
    expect(screen.queryByText('[object Object]')).not.toBeInTheDocument();
  });

  it('renders null object cells as dash', () => {
    render(
      <Table columns={[{ key: 'patientId', header: 'Patient' }]} data={[{ patientId: null }]} />,
    );
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
