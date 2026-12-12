import { http } from '@/lib/api-client';
import { delay } from '@/lib/utils';
import { PaginatedResponse, QueryPaginationParams, User } from '@/types';

const MOCK_USERS: User[] = [
  {
    id: 'usr_1',
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdyne.io',
    role: 'ADMIN',
    status: 'ACTIVE',
    department: 'DevOps & Security',
    createdAt: '2026-01-15T08:30:00Z',
    updatedAt: '2026-08-10T12:00:00Z',
  },
  {
    id: 'usr_2',
    name: 'Alex Rivera',
    email: 'alex.rivera@enterprise.io',
    role: 'MANAGER',
    status: 'ACTIVE',
    department: 'Product Engineering',
    createdAt: '2026-02-01T10:15:00Z',
    updatedAt: '2026-08-18T14:20:00Z',
  },
  {
    id: 'usr_3',
    name: 'Elena Rostova',
    email: 'elena.rostova@enterprise.io',
    role: 'MEMBER',
    status: 'ACTIVE',
    department: 'Data Analytics',
    createdAt: '2026-03-20T09:00:00Z',
    updatedAt: '2026-07-29T11:45:00Z',
  },
  {
    id: 'usr_4',
    name: 'Marcus Vance',
    email: 'marcus.vance@enterprise.io',
    role: 'VIEWER',
    status: 'PENDING',
    department: 'Finance & Operations',
    createdAt: '2026-07-04T16:00:00Z',
    updatedAt: '2026-08-01T09:10:00Z',
  },
];

export const userService = {
  getUsers: async (params?: QueryPaginationParams): Promise<PaginatedResponse<User>> => {
    try {
      return await http.get<PaginatedResponse<User>>('/users', { params });
    } catch (error) {
      await delay(400);
      return {
        items: MOCK_USERS,
        total: MOCK_USERS.length,
        page: params?.page || 1,
        pageSize: params?.pageSize || 10,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      };
    }
  },

  getUserById: async (id: string): Promise<User> => {
    try {
      return await http.get<User>(`/users/${id}`);
    } catch (error) {
      const user = MOCK_USERS.find((u) => u.id === id);
      if (!user) throw new Error('User not found');
      return user;
    }
  },
};
