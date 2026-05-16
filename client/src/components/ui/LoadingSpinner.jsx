import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full"></div>
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin relative z-10" />
      </div>
      <p className="text-sm font-bold text-slate-400 tracking-widest uppercase animate-pulse">{message}</p>
    </div>
  );
};
