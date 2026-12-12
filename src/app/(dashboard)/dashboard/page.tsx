'use client';

import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import {
  Activity,
  ArrowUpRight,
  DollarSign,
  TrendingUp,
  Users,
  ChevronRight,
  MoreHorizontal,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { delay, formatCurrency } from '@/lib/utils';
import { userService } from '@/services/user.service';
import { useAuthStore } from '@/stores/auth-store';

interface StatCard {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  trend: 'up' | 'down';
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const statsQuery = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      await delay(500);
      return [
        { title: 'Total Revenue', value: '$128,430', change: 12.5, trend: 'up' as const },
        { title: 'Active Users', value: '8,247', change: 4.3, trend: 'up' as const },
        { title: 'Conversion Rate', value: '3.24%', change: -1.1, trend: 'down' as const },
        { title: 'Avg. Session', value: '4m 32s', change: 2.8, trend: 'up' as const },
      ];
    },
    staleTime: 1000 * 60,
  });

  const usersQuery = useQuery({
    queryKey: ['users-recent'],
    queryFn: async () => {
      try {
        return await userService.getUsers({ page: 1, pageSize: 5 });
      } catch {
        await delay(400);
        return {
          items: [
            {
              id: 'u1',
              name: 'Alice Johnson',
              email: 'alice@example.com',
              role: 'ADMIN',
              status: 'ACTIVE',
              createdAt: new Date(Date.now() - 3_600_000 * 2).toISOString(),
              updatedAt: new Date().toISOString(),
              department: 'Engineering',
            },
            {
              id: 'u2',
              name: 'Bob Smith',
              email: 'bob@example.com',
              role: 'MEMBER',
              status: 'ACTIVE',
              createdAt: new Date(Date.now() - 3_600_000 * 26).toISOString(),
              updatedAt: new Date().toISOString(),
              department: 'Sales',
            },
            {
              id: 'u3',
              name: 'Carol Davis',
              email: 'carol@example.com',
              role: 'MEMBER',
              status: 'PENDING',
              createdAt: new Date(Date.now() - 3_600_000 * 50).toISOString(),
              updatedAt: new Date().toISOString(),
              department: 'Support',
            },
            {
              id: 'u4',
              name: 'David Lee',
              email: 'david@example.com',
              role: 'MEMBER',
              status: 'ACTIVE',
              createdAt: new Date(Date.now() - 3_600_000 * 80).toISOString(),
              updatedAt: new Date().toISOString(),
              department: 'Marketing',
            },
            {
              id: 'u5',
              name: 'Eva Martinez',
              email: 'eva@example.com',
              role: 'ADMIN',
              status: 'INACTIVE',
              createdAt: new Date(Date.now() - 3_600_000 * 120).toISOString(),
              updatedAt: new Date().toISOString(),
              department: 'Product',
            },
          ],
          total: 124,
          page: 1,
          pageSize: 5,
        };
      }
    },
  });

  const statCards: (StatCard | null)[] =
    statsQuery.data?.map((s, i) => {
      const icons = [
        { icon: <DollarSign className="h-5 w-5" />, bg: 'bg-emerald-500/15', color: 'text-emerald-600 dark:text-emerald-400' },
        { icon: <Users className="h-5 w-5" />, bg: 'bg-blue-500/15', color: 'text-blue-600 dark:text-blue-400' },
        { icon: <TrendingUp className="h-5 w-5" />, bg: 'bg-violet-500/15', color: 'text-violet-600 dark:text-violet-400' },
        { icon: <Activity className="h-5 w-5" />, bg: 'bg-amber-500/15', color: 'text-amber-600 dark:text-amber-400' },
      ];
      return {
        title: s.title,
        value: s.value,
        change: s.change,
        changeLabel: `${Math.abs(s.change)}% vs last week`,
        trend: s.trend,
        ...icons[i],
      };
    }) ?? Array(4).fill(null);

  function refreshDashboard() {
    toast.promise(
      Promise.all([statsQuery.refetch(), usersQuery.refetch()]),
      {
        loading: 'Refreshing dashboard data...',
        success: () => {
          return 'Dashboard refreshed';
        },
        error: 'Failed to refresh dashboard',
      }
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Welcome back{user ? `, ${(user.name ?? user.email.split('@')[0]).split(' ')[0]}` : ''} 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening across your platform today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={refreshDashboard}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button size="sm" asChild>
            <Link href="#">
              <ArrowUpRight className="mr-2 h-4 w-4" />
              New Report
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat?.title ?? <Skeleton className="h-4 w-24" />}
                </CardTitle>
                <CardDescription className="text-2xl font-bold text-foreground">
                  {stat?.value ?? <Skeleton className="h-8 w-28" />}
                </CardDescription>
              </div>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat?.iconBg ?? 'bg-muted'}`}
              >
                <div className={stat?.iconColor ?? 'text-muted-foreground'}>
                  {stat?.icon ?? <Skeleton className="h-5 w-5" />}
                </div>
              </div>
            </CardHeader>
            <CardFooter className="pt-0">
              {stat ? (
                <div className="flex items-center gap-1 text-xs font-medium">
                  {stat.trend === 'up' ? (
                    <ArrowUp className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <ArrowDown className="h-3.5 w-3.5 text-destructive" />
                  )}
                  <span className={stat.trend === 'up' ? 'text-emerald-500' : 'text-destructive'}>
                    {Math.abs(stat.change)}%
                  </span>
                  <span className="text-muted-foreground">{stat.changeLabel}</span>
                </div>
              ) : (
                <Skeleton className="h-4 w-32" />
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle>Recent Users</CardTitle>
              <CardDescription>
                {usersQuery.data
                  ? `${usersQuery.data.total} users in your workspace`
                  : 'Loading user list...'}
              </CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="More options">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Export CSV</DropdownMenuItem>
                <DropdownMenuItem>Invite Users</DropdownMenuItem>
                <DropdownMenuItem>Manage Roles</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">User</th>
                    <th className="hidden px-4 py-3 text-left font-medium md:table-cell">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {usersQuery.isLoading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                          <td className="px-4 py-3">
                            <Skeleton className="h-8 w-48" />
                          </td>
                          <td className="hidden px-4 py-3 md:table-cell">
                            <Skeleton className="h-4 w-24" />
                          </td>
                          <td className="px-4 py-3">
                            <Skeleton className="h-5 w-20" />
                          </td>
                          <td className="hidden px-4 py-3 sm:table-cell">
                            <div className="flex justify-end">
                              <Skeleton className="h-4 w-28" />
                            </div>
                          </td>
                        </tr>
                      ))
                    : usersQuery.data?.items.map((u) => (
                        <tr key={u.id} className="hover:bg-muted/30">
                          <td className="px-4 py-3">
                            <div className="flex flex-col">
                              <span className="font-medium">{u.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {u.email}
                              </span>
                            </div>
                          </td>
                          <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                            {u.department}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                u.status === 'ACTIVE'
                                  ? 'success'
                                  : u.status === 'PENDING'
                                    ? 'warning'
                                    : 'destructive'
                              }
                            >
                              {u.status}
                            </Badge>
                          </td>
                          <td className="hidden px-4 py-3 text-right text-muted-foreground sm:table-cell">
                            {formatDistanceToNow(new Date(u.createdAt), {
                              addSuffix: true,
                            })}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t pt-4">
            <p className="text-xs text-muted-foreground">
              Showing {usersQuery.data?.items.length ?? 0} of{' '}
              {usersQuery.data?.total ?? '—'}
            </p>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/users">
                View all
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
              <CardDescription>
                Common admin tasks for your workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button variant="outline" className="justify-start" asChild>
                <Link href="#">
                  <Users className="mr-2 h-4 w-4" />
                  Invite Team Members
                </Link>
              </Button>
              <Button variant="outline" className="justify-start" asChild>
                <Link href="#">
                  <Activity className="mr-2 h-4 w-4" />
                  View Audit Log
                </Link>
              </Button>
              <Button variant="outline" className="justify-start" asChild>
                <Link href="#">
                  <DollarSign className="mr-2 h-4 w-4" />
                  Billing &amp; Plans
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">System Status</CardTitle>
              <CardDescription>
                All services operating normally.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { name: 'API Gateway', status: 'Operational', pct: 99.99 },
                { name: 'Auth Service', status: 'Operational', pct: 99.98 },
                { name: 'Database', status: 'Operational', pct: 99.95 },
                { name: 'CDN / Edge', status: 'Degraded', pct: 98.4 },
              ].map((svc) => (
                <div key={svc.name}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">{svc.name}</span>
                    <span
                      className={
                        svc.status === 'Operational'
                          ? 'text-emerald-500'
                          : 'text-amber-500'
                      }
                    >
                      {svc.status}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${
                        svc.status === 'Operational'
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${svc.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
