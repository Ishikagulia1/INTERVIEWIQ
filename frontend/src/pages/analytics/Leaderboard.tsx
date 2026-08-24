import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Flame, Medal } from 'lucide-react';
import analyticsApi from '@/api/analytics';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const rankColors: Record<number, string> = {
  1: 'text-yellow-500',
  2: 'text-slate-400',
  3: 'text-amber-700',
};

export default function Leaderboard() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', page],
    queryFn: () => analyticsApi.getLeaderboard({ page, limit: 20 }),
    select: (res) => res.data.data,
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <Trophy className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-2 text-2xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground">
          {data ? `You're ranked #${data.myRank} overall` : 'See how you stack up against other users'}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {data?.leaderboard.map((entry) => (
            <Card key={entry.userId} className={cn(entry.isCurrentUser && 'border-primary ring-1 ring-primary')}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex w-8 shrink-0 items-center justify-center">
                  {entry.rank <= 3 ? (
                    <Medal className={cn('h-5 w-5', rankColors[entry.rank])} />
                  ) : (
                    <span className="text-sm font-semibold text-muted-foreground">#{entry.rank}</span>
                  )}
                </div>

                <Avatar className="h-10 w-10">
                  <AvatarImage src={entry.avatar?.url} alt={entry.name} />
                  <AvatarFallback>{entry.name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {entry.name} {entry.isCurrentUser && <span className="text-primary">(You)</span>}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    Level {entry.level} · {entry.totalInterviews} interviews
                    {entry.currentStreak > 0 && (
                      <span className="flex items-center gap-0.5 text-destructive">
                        <Flame className="h-3 w-3" /> {entry.currentStreak}
                      </span>
                    )}
                  </p>
                </div>

                <Badge variant="secondary" className="shrink-0">
                  {entry.xp} XP
                </Badge>
              </CardContent>
            </Card>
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
