import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import authApi from '@/api/auth';
import { useAuth } from '@/context/AuthContext';

type Status = 'verifying' | 'success' | 'error';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { refreshUser, isAuthenticated } = useAuth();
  const [status, setStatus] = useState<Status>('verifying');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('This verification link is missing its token.');
      return;
    }

    const verify = async () => {
      try {
        await authApi.verifyEmail(token);
        setStatus('success');
        if (isAuthenticated) await refreshUser();
      } catch (error) {
        setStatus('error');
        setErrorMessage(
          isAxiosError(error) ? error.response?.data?.message : 'Verification failed. The link may have expired.'
        );
      }
    };

    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="space-y-4 text-center">
      {status === 'verifying' && (
        <>
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          <h2 className="text-xl font-bold">Verifying your email...</h2>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
          <h2 className="text-xl font-bold">Email verified!</h2>
          <p className="text-sm text-muted-foreground">Your account is now fully active.</p>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="inline-block text-sm font-medium text-primary hover:underline"
          >
            {isAuthenticated ? 'Go to dashboard' : 'Go to login'}
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <XCircle className="mx-auto h-10 w-10 text-destructive" />
          <h2 className="text-xl font-bold">Verification failed</h2>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          <Link to="/login" className="inline-block text-sm font-medium text-primary hover:underline">
            Back to login
          </Link>
        </>
      )}
    </div>
  );
}
