import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Mic, ArrowRight } from 'lucide-react';
import interviewsApi from '@/api/interviews';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const statusOptions = ['completed', 'abandoned', 'in-progress'];

export default function InterviewHistory() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['interview-history', status, page],
    queryFn: () => interviewsApi.getHistory({ status: status || undefined, page, limit: 10 }),
    select: (res) => res.data.data,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Interview History</h1>
          <p className="text-muted-foreground">Review your past mock interview sessions.</p>
        </div>
        <Button asChild>
          <Link to="/interviews/new">
            <Mic className="h-4 w-4" /> New Interview
          </Link>
        </Button>
      </div>

      <Select
        value={status || 'all'}
        onValueChange={(v) => {
          setStatus(v === 'all' ? '' : v);
          setPage(1);
        }}
      >
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {statusOptions.map((s) => (
            <SelectItem key={s} value={s}>
              {s.replace('-', ' ')}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : data?.interviews.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">No interviews found.</div>
      ) : (
        <div className="space-y-3">
          {data?.interviews.map((interview) => (
            <Link key={interview._id} to={`/interviews/${interview._id}/summary`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{interview.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(interview.createdAt), 'PPp')} · {interview.questionsAttempted}/
                      {interview.totalQuestions} questions
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        interview.status === 'completed'
                          ? interview.summary.overallScore >= 7
                            ? 'success'
                            : 'secondary'
                          : 'outline'
                      }
                    >
                      {interview.status === 'completed' ? `${interview.summary.overallScore}/10` : interview.status}
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
