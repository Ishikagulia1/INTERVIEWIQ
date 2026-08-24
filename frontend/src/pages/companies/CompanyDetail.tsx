import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Building2, Globe, MapPin, Mic, Clock } from 'lucide-react';
import companiesApi from '@/api/companies';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function CompanyDetail() {
  const { slug = '' } = useParams();
  const [questionCategory, setQuestionCategory] = useState<string>('');

  const { data: company, isLoading } = useQuery({
    queryKey: ['company', slug],
    queryFn: () => companiesApi.getBySlug(slug),
    select: (res) => res.data.data.company,
  });

  const { data: questionsData } = useQuery({
    queryKey: ['company-questions', slug, questionCategory],
    queryFn: () => companiesApi.getQuestions(slug, { category: questionCategory || undefined }),
    select: (res) => res.data.data,
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!company) return null;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {company.logo?.url ? (
              <img src={company.logo.url} alt={company.name} className="h-14 w-14 rounded-lg object-contain" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="h-7 w-7" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold">{company.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                {company.headquarters && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {company.headquarters}
                  </span>
                )}
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 hover:text-primary"
                  >
                    <Globe className="h-3.5 w-3.5" /> Website
                  </a>
                )}
                <Badge variant="outline">{company.difficulty}</Badge>
              </div>
            </div>
          </div>
          <Button asChild size="lg">
            <Link to={`/interviews/new?company=${company.slug}`}>
              <Mic className="h-4 w-4" /> Start {company.name} Mock Interview
            </Link>
          </Button>
        </CardContent>
      </Card>

      <p className="text-muted-foreground">{company.description}</p>

      <Tabs defaultValue="process">
        <TabsList>
          <TabsTrigger value="process">Interview Process</TabsTrigger>
          <TabsTrigger value="topics">Frequently Asked Topics</TabsTrigger>
          <TabsTrigger value="prep">Recommended Prep</TabsTrigger>
          <TabsTrigger value="questions">Previous Questions</TabsTrigger>
        </TabsList>

        <TabsContent value="process">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>Hiring Process</span>
                <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> {company.hiringProcess.averageProcessDuration}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {company.hiringProcess.overview && (
                <p className="text-sm text-muted-foreground">{company.hiringProcess.overview}</p>
              )}
              <div className="space-y-3">
                {company.hiringProcess.rounds.map((round) => (
                  <div key={round.roundNumber} className="flex gap-4 rounded-lg border p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {round.roundNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{round.title}</p>
                        <Badge variant="secondary" className="text-[10px]">
                          {round.duration}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{round.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="topics">
          <Card>
            <CardContent className="flex flex-wrap gap-2 p-6">
              {company.frequentlyAskedTopics.map((t) => (
                <Badge key={t.topic} variant="outline" className="text-sm">
                  {t.topic} {'★'.repeat(t.weight)}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prep">
          <div className="grid gap-4 sm:grid-cols-2">
            {company.recommendedPreparation.map((p) => (
              <Card key={p.title}>
                <CardContent className="p-5">
                  <p className="font-medium">{p.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                  {p.resourceUrl && (
                    <a
                      href={p.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-sm text-primary hover:underline"
                    >
                      View resource →
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="questions">
          <div className="space-y-3">
            {(questionsData?.questions || []).length === 0 && (
              <p className="text-sm text-muted-foreground">No sample questions available yet for this company.</p>
            )}
            {questionsData?.questions.map((q) => (
              <Card key={q._id}>
                <CardContent className="flex items-start justify-between gap-4 p-4">
                  <p className="text-sm">{q.text}</p>
                  <div className="flex shrink-0 gap-2">
                    <Badge variant="outline">{q.category}</Badge>
                    <Badge variant="secondary">{q.difficulty}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
