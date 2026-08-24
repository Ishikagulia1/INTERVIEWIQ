import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import {
  Upload,
  FileText,
  Target,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Loader2,
} from 'lucide-react';
import resumeApi from '@/api/resume';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const priorityVariant = { High: 'destructive', Medium: 'secondary', Low: 'outline' } as const;

export default function ResumeUpload() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetRole, setTargetRole] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume-latest'],
    queryFn: resumeApi.getLatest,
    select: (res) => res.data.data.resume,
    retry: false,
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('resume', selectedFile as File);
      formData.append('targetRole', targetRole);
      return resumeApi.upload(formData);
    },
    onSuccess: () => {
      toast({ title: 'Resume analyzed!', description: 'Your ATS score and suggestions are ready.' });
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ['resume-latest'] });
    },
    onError: (error) => {
      const message = isAxiosError(error) ? error.response?.data?.message : 'Upload failed. Please try again.';
      toast({ variant: 'destructive', title: 'Upload failed', description: message });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resumeApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resume-latest'] });
      toast({ title: 'Resume deleted' });
    },
  });

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast({ variant: 'destructive', title: 'Invalid file', description: 'Please upload a PDF file.' });
      return;
    }
    setSelectedFile(file);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Resume Analysis</h1>
        <p className="text-muted-foreground">Upload your resume to get an ATS score and AI-powered suggestions.</p>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-2">
            <Label htmlFor="targetRole">Target role (optional)</Label>
            <Input
              id="targetRole"
              placeholder="e.g. Software Engineer, Data Analyst"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            />
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileSelect(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition-colors',
              isDragging ? 'border-primary bg-accent' : 'border-border hover:bg-accent/50'
            )}
          >
            <Upload className="h-8 w-8 text-muted-foreground" />
            {selectedFile ? (
              <p className="text-sm font-medium">{selectedFile.name}</p>
            ) : (
              <>
                <p className="text-sm font-medium">Click to upload or drag & drop</p>
                <p className="text-xs text-muted-foreground">PDF only, up to 10MB</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
          </div>

          <Button
            className="w-full"
            disabled={!selectedFile}
            isLoading={uploadMutation.isPending}
            onClick={() => uploadMutation.mutate()}
          >
            Analyze Resume
          </Button>
        </CardContent>
      </Card>

      {uploadMutation.isPending && (
        <div className="flex flex-col items-center gap-3 py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Parsing and analyzing your resume with AI...</p>
        </div>
      )}

      {isLoading && !uploadMutation.isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : resume ? (
        <div className="space-y-6">
          <Card>
            <CardContent className="flex flex-col items-center gap-4 p-8 sm:flex-row sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Target className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">ATS Score</p>
                  <p className="text-3xl font-black">{resume.atsScore}/100</p>
                </div>
              </div>
              <div className="w-full max-w-xs space-y-1">
                <Progress value={resume.atsScore} />
                <p className="text-xs text-muted-foreground">Version {resume.version} · {resume.fileName}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive"
                onClick={() => deleteMutation.mutate(resume._id)}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2 className="h-4 w-4 text-success" /> Extracted Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {resume.parsedData.skills.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No skills detected.</p>
                ) : (
                  resume.parsedData.skills.map((s) => (
                    <Badge key={s} variant="outline">
                      {s}
                    </Badge>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertCircle className="h-4 w-4 text-destructive" /> Missing Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {resume.missingSkills.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No major gaps found for this role.</p>
                ) : (
                  resume.missingSkills.map((s) => (
                    <Badge key={s} variant="destructive">
                      {s}
                    </Badge>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4" /> Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {resume.suggestions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No suggestions — your resume looks solid!</p>
              ) : (
                resume.suggestions.map((s, i) => (
                  <div key={i} className="flex items-start justify-between gap-4 rounded-md border p-3">
                    <div>
                      <p className="text-sm font-medium">{s.category}</p>
                      <p className="text-sm text-muted-foreground">{s.suggestion}</p>
                    </div>
                    <Badge variant={priorityVariant[s.priority]}>{s.priority}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        !uploadMutation.isPending && (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <FileText className="h-10 w-10" />
            <p>No resume uploaded yet. Upload one above to get started.</p>
          </div>
        )
      )}
    </div>
  );
}
