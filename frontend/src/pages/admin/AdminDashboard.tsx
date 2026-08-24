import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, Mic, Building2, FileQuestion, FileText, ArrowRight } from 'lucide-react';
import adminApi from '@/api/admin';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.getDashboard,
    select: (res) => res.data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform-wide overview and management.</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total Students" value={data?.users.total ?? 0} icon={Users} />
          <StatCard label="Total Interviews" value={data?.interviews.total ?? 0} icon={Mic} />
          <StatCard label="Companies" value={data?.companies.total ?? 0} icon={Building2} />
          <StatCard label="Question Bank" value={data?.questions.total ?? 0} icon={FileQuestion} />
          <StatCard
            label="Avg. ATS Score"
            value={data?.resumes.averageAtsScore ?? 0}
            suffix="/100"
            icon={FileText}
            accent="success"
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">New Users (7 days)</p>
            <p className="text-xl font-bold">{data?.users.newThisWeek ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Blocked Users</p>
            <p className="text-xl font-bold">{data?.users.blocked ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Interviews Completed Today</p>
            <p className="text-xl font-bold">{data?.interviews.completedToday ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Top Companies by Popularity</CardTitle>
          <Link to="/companies" className="flex items-center gap-1 text-sm text-primary hover:underline">
            Manage <ArrowRight className="h-3 w-3" />
          </Link>
        </CardHeader>
        <CardContent className="space-y-2">
          {(data?.companies.top || []).map((c, i) => (
            <div key={c._id} className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-muted-foreground">#{i + 1}</span>
                <p className="text-sm font-medium">{c.name}</p>
              </div>
              <Badge variant="secondary">{c.totalMockInterviews} mock interviews</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
