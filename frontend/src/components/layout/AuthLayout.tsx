import { Link, Outlet } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between p-8 sm:p-12">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <BrainCircuit className="h-6 w-6 text-primary" />
          InterviewIQ
        </Link>

        <div className="mx-auto w-full max-w-sm">
          <Outlet />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} InterviewIQ. All rights reserved.
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary/80 to-indigo-900 lg:flex lg:flex-col lg:justify-center lg:p-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.15),_transparent_60%)]" />
        <div className="relative z-10 max-w-md text-white">
          <h1 className="text-4xl font-bold leading-tight">Ace your next interview with AI-powered practice.</h1>
          <p className="mt-4 text-lg text-white/80">
            Practice HR, technical, and company-specific mock interviews. Get instant AI feedback, track your
            progress, and walk in prepared.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-2xl font-bold">10+</p>
              <p className="text-sm text-white/70">Top companies</p>
            </div>
            <div>
              <p className="text-2xl font-bold">AI</p>
              <p className="text-sm text-white/70">Real-time feedback</p>
            </div>
            <div>
              <p className="text-2xl font-bold">24/7</p>
              <p className="text-sm text-white/70">Practice anytime</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
