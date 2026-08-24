import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Flame, Trophy, Mic, Target, ArrowRight, FileText } from 'lucide-react';
import { format } from 'date-fns';
import analyticsApi from '@/api/analytics';
import { useAuth } from '@/context/AuthContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: analyticsApi.getDashboard,
    select: (res) => res.data.data,
  });

  const chartData = (data?.weeklyAnalytics || []).map((d) => ({
    ...d,
    label: format(new Date(d.date), 'EEE'),
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-muted-foreground">Here's how your interview prep is going.</p>
        </div>
        <Button asChild>
          <Link to="/interviews/new">
            <Mic className="h-4 w-4" /> Start Mock Interview
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Current Streak" value={data?.stats.currentStreak ?? 0} suffix="days" icon={Flame} accent="destructive" />
          <StatCard label="Total Interviews" value={data?.stats.totalInterviews ?? 0} icon={Mic} />
          <StatCard label="XP / Level" value={`${data?.stats.xp ?? 0}`} suffix={`(Lvl ${data?.stats.level ?? 1})`} icon={Trophy} accent="success" />
          <StatCard
            label="ATS Score"
            value={data?.stats.atsScore != null ? `${data.stats.atsScore}` : '—'}
            suffix={data?.stats.atsScore != null ? '/100' : ''}
            icon={Target}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>This Week's Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} domain={[0, 10]} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="averageOverallScore"
                    name="Avg. Score"
                    stroke="hsl(var(--primary))"
                    fill="url(#scoreGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Practice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(data?.recommendedPractice || []).length === 0 && (
              <p className="text-sm text-muted-foreground">
                Complete a few mock interviews to get personalized topic recommendations.
              </p>
            )}
            {(data?.recommendedPractice || []).slice(0, 4).map((rec) => (
              <div key={rec.topic} className="space-y-1 border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{rec.topic}</p>
                  <Badge variant="outline">Weak spot</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{rec.reason}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Interviews</CardTitle>
          <Link to="/interviews" className="flex items-center gap-1 text-sm text-primary hover:underline">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </CardHeader>
        <CardContent>
          {(data?.recentInterviews || []).length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <FileText className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                You haven't completed any interviews yet. Start your first one!
              </p>
              
                <Link to="/interviews/new">Start Mock Interview</Link>
              
            </div>
          ) : (
            <div className="divide-y">
              {data?.recentInterviews.map((interview) => (
                <Link
                  key={interview._id}
                  to={`/interviews/${interview._id}/summary`}
                  className="flex items-center justify-between py-3 transition-colors hover:bg-accent/50 -mx-2 px-2 rounded-md"
                >
                  <div>
                    <p className="text-sm font-medium">{interview.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {interview.completedAt ? format(new Date(interview.completedAt), 'PP') : ''}
                    </p>
                  </div>
                  <Badge variant={interview.summary.overallScore >= 7 ? 'success' : 'secondary'}>
                    {interview.summary.overallScore}/10
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
