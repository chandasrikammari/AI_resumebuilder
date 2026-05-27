import { Loader2, Sparkles } from 'lucide-react';

export default function AIButton({
  onClick,
  loading = false,
  disabled = false,
  label = 'AI Enhance',
  size = 'sm',
  className = '',
}) {
  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-1 text-xs gap-1'
      : 'px-3 py-1.5 text-sm gap-2';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center font-medium rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${sizeClasses} ${className}`}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Sparkles className={size === 'xs' ? 'size-3' : 'size-4'} />
      )}
      {loading ? 'Enhancing…' : label}
    </button>
  );
}
