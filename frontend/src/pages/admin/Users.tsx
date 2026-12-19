import React, { useEffect, useState } from 'react';
import { userApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toast';

const ROLE_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  admin: 'primary',
  doctor: 'success',
  patient: 'warning',
  receptionist: 'default',
  staff: 'default',
};

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  active: 'success',
  inactive: 'default',
  suspended: 'error',
};

interface UserRecord {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

interface UserListState {
  items: UserRecord[];
  total: number;
  page: number;
  limit: number;
}

export const AdminUsers: React.FC = () => {
  const [data, setData] = useState<UserListState>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [userToDelete, setUserToDelete] = useState<UserRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    userApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d) => ({ ...d, page }));

  const handleDelete = async () => {
    if (!userToDelete) return;
    const userId = userToDelete._id || userToDelete.id;
    if (!userId) {
      toast('error', 'Unable to delete user: missing user ID');
      return;
    }

    setDeleting(true);
    try {
      await userApi.delete(userId);
      setData((current) => {
        const items = current.items.filter((user) => (user._id || user.id) !== userId);
        const total = Math.max(current.total - 1, 0);
        return {
          ...current,
          items,
          total,
          page: items.length === 0 && current.page > 1 ? current.page - 1 : current.page,
        };
      });
      toast('success', `${userToDelete.name} deleted`);
      setUserToDelete(null);
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Users</h1>
          <p className="text-secondaryText">Manage all system users</p>
        </div>
        <Breadcrumb items={[{ label: 'Admin' }, { label: 'Users' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'email', header: 'Email' },
          { key: 'role', header: 'Role', render: (item: any) => <Badge variant={ROLE_BADGE[item.role] || 'default'}>{item.role}</Badge> },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'lastLoginAt', header: 'Last Login' },
        ]}
        data={data.items}
        emptyMessage="No users found"
        rowActions={(item) => (
          <Button
            size="sm"
            variant="danger"
            aria-label={`Delete ${item.name}`}
            onClick={() => setUserToDelete(item)}
          >
            Delete
          </Button>
        )}
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />

      <Modal
        isOpen={userToDelete !== null}
        onClose={() => {
          if (!deleting) setUserToDelete(null);
        }}
        title="Delete user"
      >
        {userToDelete && (
          <>
            <p className="text-primaryText">
              Delete {userToDelete.name} ({userToDelete.email})? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" disabled={deleting} onClick={() => setUserToDelete(null)}>
                Cancel
              </Button>
              <Button variant="danger" loading={deleting} onClick={() => void handleDelete()}>
                Delete user
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsers;
