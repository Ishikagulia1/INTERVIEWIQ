import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
} from 'recharts';
import { format } from 'date-fns';
import analyticsApi from '@/api/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Analytics() {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ['analytics-progress', period],
    queryFn: () => analyticsApi.getProgress({ period, days: period === 'monthly' ? 365 : 30 }),
    select: (res) => res.data.data.series,
  });

  const { data: topics, isLoading: topicsLoading } = useQuery({
    queryKey: ['analytics-topics'],
    queryFn: analyticsApi.getTopics,
    select: (res) => res.data.data.topics,
  });

  const { data: companies, isLoading: companiesLoading } = useQuery({
    queryKey: ['analytics-companies'],
    queryFn: analyticsApi.getCompanies,
    select: (res) => res.data.data.companies,
  });

  const chartData = (progress || []).map((p) => ({
    ...p,
    label: format(new Date(p.date), period === 'monthly' ? 'MMM' : 'MMM d'),
  }));

  const radarData = (topics || []).slice(0, 8).map((t) => ({ topic: t.topic, score: t.averageScore }));

  const companyChartData = (companies || []).map((c) => ({ name: c.company.name, score: c.averageScore }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">Deep dive into your interview performance over time.</p>
        </div>
        <Select value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Score Progress</CardTitle>
        </CardHeader>
        <CardContent>
          {progressLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : chartData.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Not enough data yet — complete a few interviews to see your trend.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis yAxisId="score" domain={[0, 10]} tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis yAxisId="count" orientation="right" tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 12 }} />
                  <Line
                    yAxisId="score"
                    type="monotone"
                    dataKey="averageOverallScore"
                    name="Avg. Score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="count"
                    type="monotone"
                    dataKey="interviewsCompleted"
                    name="Interviews"
                    stroke="hsl(var(--success))"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Topic Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {topicsLoading ? (
              <Skeleton className="h-72 w-full" />
            ) : radarData.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Complete more interviews across different topics to see this breakdown.
              </p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid className="stroke-muted" />
                    <PolarAngleAxis dataKey="topic" fontSize={11} />
                    <PolarRadiusAxis domain={[0, 10]} fontSize={10} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.35}
                    />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 12 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Company Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {companiesLoading ? (
              <Skeleton className="h-72 w-full" />
            ) : companyChartData.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Practice a company-specific interview to see your performance here.
              </p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={companyChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis domain={[0, 10]} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 12 }} />
                    <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
