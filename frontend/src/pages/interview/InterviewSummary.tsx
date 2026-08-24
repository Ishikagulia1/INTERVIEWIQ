import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, TrendingDown, TrendingUp, RotateCcw } from 'lucide-react';
import interviewsApi from '@/api/interviews';
import type { Interview } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

type SummaryScoreKey = Extract<
  keyof Interview['summary'],
  | 'averageCommunicationScore'
  | 'averageTechnicalScore'
  | 'averageGrammarScore'
  | 'averageConfidenceScore'
  | 'averageProfessionalismScore'
  | 'averageStarMethodScore'
>;

const scoreRows: Array<{ key: SummaryScoreKey; label: string }> = [
  { key: 'averageCommunicationScore', label: 'Communication' },
  { key: 'averageTechnicalScore', label: 'Technical' },
  { key: 'averageGrammarScore', label: 'Grammar' },
  { key: 'averageConfidenceScore', label: 'Confidence' },
  { key: 'averageProfessionalismScore', label: 'Professionalism' },
  { key: 'averageStarMethodScore', label: 'STAR Method' },
];

export default function InterviewSummary() {
  const { id = '' } = useParams();

  const { data: interview, isLoading } = useQuery({
    queryKey: ['interview', id],
    queryFn: () => interviewsApi.getById(id),
    select: (res) => res.data.data.interview,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!interview) return null;

  const { summary } = interview;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Interview Complete!</h1>
        <p className="text-muted-foreground">{interview.title}</p>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center gap-2 p-8">
          <p className="text-sm text-muted-foreground">Overall Score</p>
          <p className="text-5xl font-black text-primary">{summary.overallScore}/10</p>
        </CardContent>
      </Card>

      {summary.overallFeedback && (
        <Card>
          <CardContent className="p-6">
            <p className="text-sm leading-relaxed">{summary.overallFeedback}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-success" /> Strong Topics
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {summary.strongTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">Not enough data yet.</p>
            ) : (
              summary.strongTopics.map((t) => (
                <Badge key={t} variant="success">
                  {t}
                </Badge>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingDown className="h-4 w-4 text-destructive" /> Areas to Improve
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {summary.weakTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">Not enough data yet.</p>
            ) : (
              summary.weakTopics.map((t) => (
                <Badge key={t} variant="destructive">
                  {t}
                </Badge>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Score Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {scoreRows.map(({ key, label }) => (
            <div key={key} className="rounded-md border p-3 text-center">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-lg font-semibold">{summary[key]}/10</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Question by Question</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {interview.responses.map((response, i) => (
            <div key={response._id} className="space-y-2 border-b pb-4 last:border-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium">
                  {i + 1}. {response.questionText}
                </p>
                {response.wasSkipped ? (
                  <Badge variant="secondary">Skipped</Badge>
                ) : (
                  <Badge variant={response.evaluation.overallRating >= 7 ? 'success' : 'secondary'}>
                    {response.evaluation.overallRating}/10
                  </Badge>
                )}
              </div>
              {!response.wasSkipped && response.evaluation.aiSuggestions && (
                <p className="text-sm text-muted-foreground">{response.evaluation.aiSuggestions}</p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button asChild variant="outline" className="flex-1">
          <Link to="/interviews">View All Interviews</Link>
        </Button>
        <Button asChild className="flex-1">
          <Link to="/interviews/new">
            <RotateCcw className="h-4 w-4" /> Practice Again
          </Link>
        </Button>
      </div>
    </div>
  );
}
