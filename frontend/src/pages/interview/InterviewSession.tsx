import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Mic, Square, SkipForward, Loader2, AlertTriangle, Clock } from 'lucide-react';
import interviewsApi from '@/api/interviews';
import type { Question } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useMediaRecorder } from '@/hooks/useMediaRecorder';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface LocationState {
  questions: Question[];
}

export default function InterviewSession() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const questions = (location.state as LocationState | null)?.questions || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'recording' | 'reviewing' | 'submitting'>('ready');

  const { audioUrl, error: recordingError, startRecording, stopRecording, resetRecording } =
    useMediaRecorder();
  const { transcript, isListening, isSupported, startListening, stopListening, resetTranscript, setTranscript } =
    useSpeechRecognition();

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  useEffect(() => {
    if (phase !== 'recording') return undefined;
    const interval = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const submitAnswerMutation = useMutation({
    mutationFn: ({ audioBlob }: { audioBlob: Blob | null }) => {
      const formData = new FormData();
      formData.append('transcript', transcript);
      formData.append('durationSeconds', String(secondsElapsed));
      if (audioBlob) formData.append('audio', audioBlob, 'answer.webm');
      return interviewsApi.submitAnswer(id, currentQuestion._id, formData);
    },
  });

  const skipMutation = useMutation({
    mutationFn: () => interviewsApi.skipQuestion(id, currentQuestion._id),
  });

  const completeMutation = useMutation({
    mutationFn: () => interviewsApi.complete(id),
    onSuccess: () => navigate(`/interviews/${id}/summary`),
    onError: (error) => {
      const message = isAxiosError(error) ? error.response?.data?.message : 'Failed to complete interview.';
      toast({ variant: 'destructive', title: 'Something went wrong', description: message });
    },
  });

  const goToNextQuestion = () => {
    resetRecording();
    resetTranscript();
    setSecondsElapsed(0);
    setPhase('ready');

    if (isLastQuestion) {
      completeMutation.mutate();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleStartRecording = async () => {
    await startRecording();
    if (isSupported) startListening();
    setPhase('recording');
  };

  const handleStopRecording = async () => {
    setPhase('submitting');
    if (isListening) stopListening();
    const blob = await stopRecording();

    submitAnswerMutation.mutate(
      { audioBlob: blob },
      {
        onSuccess: () => {
          setPhase('reviewing');
        },
        onError: (error) => {
          const message = isAxiosError(error) ? error.response?.data?.message : 'Failed to submit your answer.';
          toast({ variant: 'destructive', title: 'Submission failed', description: message });
          setPhase('ready');
        },
      }
    );
  };

  const handleSkip = () => {
    skipMutation.mutate(undefined, {
      onSuccess: () => goToNextQuestion(),
      onError: () => {
        toast({ variant: 'destructive', title: 'Could not skip question' });
      },
    });
  };

  const lastEvaluation = submitAnswerMutation.data?.data.data.response.evaluation;

  const formattedTime = useMemo(() => {
    const mins = Math.floor(secondsElapsed / 60)
      .toString()
      .padStart(2, '0');
    const secs = (secondsElapsed % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }, [secondsElapsed]);

  if (questions.length === 0 || !currentQuestion) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />
        <h2 className="mt-4 text-xl font-bold">Session data not found</h2>
        <p className="mt-2 text-muted-foreground">
          This can happen after a page refresh. Please start a new interview session.
        </p>
        <Button className="mt-6" onClick={() => navigate('/interviews/new')}>
          Start New Interview
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {formattedTime}
          </span>
        </div>
        <Progress value={((currentIndex + (phase === 'reviewing' ? 1 : 0)) / questions.length) * 100} />
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{currentQuestion.category}</Badge>
            <Badge variant="secondary">{currentQuestion.topic}</Badge>
            <Badge variant="secondary">{currentQuestion.difficulty}</Badge>
          </div>
          <p className="text-lg font-medium">{currentQuestion.text}</p>
        </CardContent>
      </Card>

      {recordingError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {recordingError}
        </div>
      )}

      {phase === 'ready' && (
        <div className="flex flex-col items-center gap-4 py-8">
          <Button size="lg" onClick={handleStartRecording}>
            <Mic className="h-4 w-4" /> Start Answer
          </Button>
          <Button variant="ghost" size="sm" onClick={handleSkip} isLoading={skipMutation.isPending}>
            <SkipForward className="h-4 w-4" /> Skip this question
          </Button>
        </div>
      )}

      {phase === 'recording' && (
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3 py-6">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <span className="absolute h-16 w-16 animate-ping rounded-full bg-destructive/20" />
              <Mic className="h-7 w-7 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground">Recording... speak your answer now</p>
          </div>

          {isSupported ? (
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-muted-foreground">Live transcript</p>
                <p className="mt-1 min-h-[3rem] text-sm">{transcript || 'Listening...'}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Your browser doesn't support live transcription — type your answer as you speak instead.
              </p>
              <Textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Type your answer here..."
                rows={4}
              />
            </div>
          )}

          <Button size="lg" variant="destructive" className="w-full" onClick={handleStopRecording}>
            <Square className="h-4 w-4" /> Stop & Submit Answer
          </Button>
        </div>
      )}

      {phase === 'submitting' && (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">AI is evaluating your answer...</p>
        </div>
      )}

      {phase === 'reviewing' && lastEvaluation && (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Overall Rating</p>
                <Badge variant={lastEvaluation.overallRating >= 7 ? 'success' : 'secondary'} className="text-base">
                  {lastEvaluation.overallRating}/10
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                {[
                  ['Communication', lastEvaluation.communicationScore],
                  ['Technical', lastEvaluation.technicalScore],
                  ['Grammar', lastEvaluation.grammarScore],
                  ['Confidence', lastEvaluation.confidenceScore],
                  ['Professionalism', lastEvaluation.professionalismScore],
                  ['STAR Method', lastEvaluation.starMethodScore],
                ].map(([label, score]) => (
                  <div key={label as string} className="rounded-md border p-2 text-center">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-semibold">{score}/10</p>
                  </div>
                ))}
              </div>

              {lastEvaluation.strengths.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-success">Strengths</p>
                  <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
                    {lastEvaluation.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {lastEvaluation.improvements.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-destructive">Areas to improve</p>
                  <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
                    {lastEvaluation.improvements.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {lastEvaluation.aiSuggestions && (
                <p className={cn('rounded-md bg-accent p-3 text-sm text-accent-foreground')}>
                  💡 {lastEvaluation.aiSuggestions}
                </p>
              )}

              {audioUrl && <audio controls src={audioUrl} className="w-full" />}
            </CardContent>
          </Card>

          <Button size="lg" className="w-full" onClick={goToNextQuestion} isLoading={completeMutation.isPending}>
            {isLastQuestion ? 'Finish Interview' : 'Next Question'}
          </Button>
        </div>
      )}
    </div>
  );
}
