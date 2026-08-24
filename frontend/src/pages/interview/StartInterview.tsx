import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Mic, Building2, MessageSquare, Code2, Shuffle } from 'lucide-react';
import interviewsApi, { type StartInterviewPayload } from '@/api/interviews';
import companiesApi from '@/api/companies';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const typeOptions: Array<{ value: StartInterviewPayload['type']; label: string; description: string; icon: typeof Mic }> = [
  { value: 'HR', label: 'HR / Behavioral', description: 'Common HR and behavioral questions', icon: MessageSquare },
  { value: 'Technical', label: 'Technical', description: 'Core technical and coding questions', icon: Code2 },
  { value: 'Company-Specific', label: 'Company-Specific', description: 'Tailored to a target company', icon: Building2 },
  { value: 'Mixed', label: 'Mixed', description: 'A blend of HR and technical questions', icon: Shuffle },
];

export default function StartInterview() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const [type, setType] = useState<StartInterviewPayload['type']>(
    searchParams.get('company') ? 'Company-Specific' : 'HR'
  );
  const [companySlug, setCompanySlug] = useState(searchParams.get('company') || '');
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(8);

  const { data: companies } = useQuery({
    queryKey: ['companies-for-select'],
    queryFn: () => companiesApi.list({ limit: 50, sort: 'name' }),
    select: (res) => res.data.data.companies,
    enabled: type === 'Company-Specific',
  });

  const startMutation = useMutation({
    mutationFn: interviewsApi.start,
    onSuccess: (res) => {
      const { interview, questions } = res.data.data;
      navigate(`/interviews/${interview._id}/session`, { state: { questions } });
    },
    onError: (error) => {
      const message = isAxiosError(error) ? error.response?.data?.message : 'Failed to start interview.';
      toast({ variant: 'destructive', title: 'Could not start interview', description: message });
    },
  });

  const handleStart = () => {
    if (type === 'Company-Specific' && !companySlug) {
      toast({ variant: 'destructive', title: 'Select a company', description: 'Please choose a company to continue.' });
      return;
    }

    startMutation.mutate({
      type,
      companySlug: type === 'Company-Specific' ? companySlug : undefined,
      topic: topic || undefined,
      numQuestions,
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Start a Mock Interview</h1>
        <p className="text-muted-foreground">Configure your session and we'll pick the right questions.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {typeOptions.map(({ value, label, description, icon: Icon }) => (
          <button key={value} type="button" onClick={() => setType(value)} className="text-left">
            <Card
              className={cn(
                'h-full cursor-pointer transition-all hover:border-primary',
                type === value && 'border-primary ring-1 ring-primary'
              )}
            >
              <CardContent className="flex items-start gap-3 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {type === 'Company-Specific' && (
        <div className="space-y-2">
          <Label>Company</Label>
          <Select value={companySlug} onValueChange={setCompanySlug}>
            <SelectTrigger>
              <SelectValue placeholder="Select a company" />
            </SelectTrigger>
            <SelectContent>
              {companies?.map((c) => (
                <SelectItem key={c._id} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="topic">Focus topic (optional)</Label>
        <Input
          id="topic"
          placeholder="e.g. System Design, Arrays, Leadership"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Number of questions: {numQuestions}</Label>
        <input
          type="range"
          min={3}
          max={15}
          value={numQuestions}
          onChange={(e) => setNumQuestions(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>

      <Button size="lg" className="w-full" onClick={handleStart} isLoading={startMutation.isPending}>
        <Mic className="h-4 w-4" /> Start Interview
      </Button>
    </div>
  );
}
