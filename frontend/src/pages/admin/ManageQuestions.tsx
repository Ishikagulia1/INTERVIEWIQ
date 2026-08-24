import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import adminApi from '@/api/admin';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { Question } from '@/types';

const categories = ['HR', 'Technical', 'Company-Specific', 'Behavioral', 'System-Design', 'Coding', 'Daily-Challenge'];
const difficulties = ['Easy', 'Medium', 'Hard'];

const questionSchema = z.object({
  text: z.string().trim().min(5, 'Question must be at least 5 characters'),
  category: z.string().min(1, 'Category is required'),
  topic: z.string().trim().min(1, 'Topic is required'),
  difficulty: z.string().min(1),
  expectedDurationSeconds: z.coerce.number().int().min(15).max(900),
});

type QuestionFormValues = z.infer<typeof questionSchema>;

export default function ManageQuestions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-questions', search, page],
    queryFn: () => adminApi.getQuestions({ search: search || undefined, page, limit: 15 }),
    select: (res) => res.data.data,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: { category: 'HR', difficulty: 'Medium', expectedDurationSeconds: 120 },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-questions'] });

  const createMutation = useMutation({
    mutationFn: adminApi.createQuestion,
    onSuccess: () => {
      invalidate();
      toast({ title: 'Question created' });
      setDialogOpen(false);
      reset();
    },
    onError: (error) => {
      const message = isAxiosError(error) ? error.response?.data?.message : 'Failed to create question.';
      toast({ variant: 'destructive', title: 'Create failed', description: message });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: QuestionFormValues }) =>
      adminApi.updateQuestion(id, payload),
    onSuccess: () => {
      invalidate();
      toast({ title: 'Question updated' });
      setDialogOpen(false);
      setEditingQuestion(null);
      reset();
    },
    onError: () => toast({ variant: 'destructive', title: 'Failed to update question' }),
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteQuestion,
    onSuccess: () => {
      invalidate();
      toast({ title: 'Question deleted' });
    },
  });

  const openCreateDialog = () => {
    setEditingQuestion(null);
    reset({ text: '', category: 'HR', topic: '', difficulty: 'Medium', expectedDurationSeconds: 120 });
    setDialogOpen(true);
  };

  const openEditDialog = (question: Question) => {
    setEditingQuestion(question);
    reset({
      text: question.text,
      category: question.category,
      topic: question.topic,
      difficulty: question.difficulty,
      expectedDurationSeconds: question.expectedDurationSeconds,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: QuestionFormValues) => {
    if (editingQuestion) {
      updateMutation.mutate({ id: editingQuestion._id, payload: values });
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Manage Questions</h1>
          <p className="text-muted-foreground">Add, edit, and remove interview question bank entries.</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4" /> New Question
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search questions..."
          className="pl-9"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {data?.questions.map((question) => (
            <Card key={question._id}>
              <CardContent className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium">{question.text}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <Badge variant="outline">{question.category}</Badge>
                    <Badge variant="secondary">{question.topic}</Badge>
                    <Badge variant="secondary">{question.difficulty}</Badge>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEditDialog(question)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => deleteMutation.mutate(question._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingQuestion ? 'Edit Question' : 'New Question'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="text">Question text</Label>
              <Textarea id="text" rows={3} {...register('text')} />
              {errors.text && <p className="text-xs text-destructive">{errors.text.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  {...register('category')}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <select
                  id="difficulty"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  {...register('difficulty')}
                >
                  {difficulties.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="topic">Topic</Label>
                <Input id="topic" placeholder="e.g. Arrays, Leadership" {...register('topic')} />
                {errors.topic && <p className="text-xs text-destructive">{errors.topic.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedDurationSeconds">Duration (seconds)</Label>
                <Input id="expectedDurationSeconds" type="number" {...register('expectedDurationSeconds')} />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" isLoading={isSubmitting}>
                {editingQuestion ? 'Save Changes' : 'Create Question'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
