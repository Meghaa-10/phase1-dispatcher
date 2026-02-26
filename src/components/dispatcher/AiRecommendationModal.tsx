import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Notification } from '@/types/fsm';
import { cn } from '@/lib/utils';
import {
  Brain,
  MapPin,
  Clock,
  Award,
  Briefcase,
  Star,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  User,
  Shield,
  Target,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

interface TechnicianInfo {
  id: string;
  name: string;
  region: string;
  distance_km: number;
  eta_mins: number;
  skills: string[];
  certifications: string[];
  first_time_fix_rate: number;
  current_workload: number;
  years_experience: number;
  status: string;
}

interface Recommendation {
  rank: number;
  technician: TechnicianInfo;
  match_score: number;
  reasoning: string;
}

interface SolveResponse {
  task_summary: string;
  recommendations: Recommendation[];
  ai_analysis: string;
}

interface AiRecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notification: Notification | null;
  onAssign: (technicianName: string, notificationId: string) => void;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const rankConfig: Record<number, { color: string; bg: string; label: string }> = {
  1: { color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200', label: 'Best Match' },
  2: { color: 'text-slate-500', bg: 'bg-slate-50 border-slate-200', label: '2nd Choice' },
  3: { color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', label: '3rd Choice' },
};

export function AiRecommendationModal({
  isOpen,
  onClose,
  notification,
  onAssign,
}: AiRecommendationModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SolveResponse | null>(null);
  const [assignedTechId, setAssignedTechId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !notification) {
      setResult(null);
      setError(null);
      setAssignedTechId(null);
      return;
    }

    const fetchRecommendations = async () => {
      setLoading(true);
      setError(null);
      setResult(null);

      try {
        const response = await fetch(`${API_BASE}/api/solve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            notification_type: notification.notificationType,
            category: notification.category,
            priority: notification.priority,
            region: notification.region || 'Leeds',
            ticket_id: notification.ticketId || null,
            task_id: notification.taskId || null,
            engineer_name: notification.engineerName || null,
            message: notification.message,
            sla_deadline: new Date(notification.slaDeadline).toISOString(),
          }),
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data: SolveResponse = await response.json();
        setResult(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to connect to the AI service. Make sure the backend is running on port 8000.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [isOpen, notification]);

  const handleRetry = () => {
    if (!notification) return;
    setResult(null);
    setError(null);
    setLoading(true);

    fetch(`${API_BASE}/api/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notification_type: notification.notificationType,
        category: notification.category,
        priority: notification.priority,
        region: notification.region || 'Leeds',
        ticket_id: notification.ticketId || null,
        task_id: notification.taskId || null,
        engineer_name: notification.engineerName || null,
        message: notification.message,
        sla_deadline: new Date(notification.slaDeadline).toISOString(),
      }),
    })
      .then((r) => {
        if (!r.ok) throw new Error(`Server error: ${r.status}`);
        return r.json();
      })
      .then((data) => setResult(data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Connection failed.')
      )
      .finally(() => setLoading(false));
  };

  const handleAssign = (tech: TechnicianInfo) => {
    setAssignedTechId(tech.id);
    onAssign(tech.name, notification?.id || '');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="p-5 pb-4 border-b border-border bg-gradient-to-r from-violet-50 to-blue-50 dark:from-violet-950/30 dark:to-blue-950/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/50">
              <Brain className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold">
                AI Dispatch Recommendation
              </DialogTitle>
              <DialogDescription className="text-sm mt-1">
                {notification
                  ? `${notification.notificationType} — ${notification.priority} in ${notification.region || 'Unknown'}`
                  : 'Analysing task...'}
              </DialogDescription>
            </div>
          </div>

          {notification && (
            <div className="mt-3 p-3 rounded-lg bg-background/80 border border-border text-sm text-foreground leading-relaxed">
              {notification.message}
            </div>
          )}
        </DialogHeader>

        {/* Body */}
        <ScrollArea className="flex-1 max-h-[60vh]">
          <div className="p-5">
            {/* Loading state */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="relative">
                  <div className="p-4 rounded-full bg-violet-100 dark:bg-violet-900/50">
                    <Loader2 className="h-8 w-8 text-violet-600 dark:text-violet-400 animate-spin" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-foreground">
                    Analysing task &amp; matching technicians...
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Evaluating proximity, skills, certifications and availability
                  </p>
                </div>
              </div>
            )}

            {/* Error state */}
            {error && (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="p-4 rounded-full bg-destructive/10">
                  <AlertTriangle className="h-8 w-8 text-destructive" />
                </div>
                <div className="text-center max-w-md">
                  <p className="font-semibold text-foreground">
                    Unable to get recommendations
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{error}</p>
                </div>
                <button
                  onClick={handleRetry}
                  className="flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </button>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="space-y-5">
                {/* AI Analysis */}
                <div className="p-4 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    <span className="text-sm font-semibold text-violet-700 dark:text-violet-300">
                      AI Analysis
                    </span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">
                    {result.ai_analysis}
                  </p>
                </div>

                {/* Recommendations */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    Recommended Technicians
                  </h3>

                  {result.recommendations.map((rec) => {
                    const config = rankConfig[rec.rank] || rankConfig[3];
                    const isAssigned = assignedTechId === rec.technician.id;

                    return (
                      <div
                        key={rec.technician.id}
                        className={cn(
                          'rounded-lg border p-4 transition-all',
                          config.bg,
                          isAssigned && 'ring-2 ring-green-500 border-green-300'
                        )}
                      >
                        {/* Top row: rank, name, score, assign */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border',
                                rec.rank === 1
                                  ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
                                  : rec.rank === 2
                                    ? 'bg-slate-100 text-slate-600 border-slate-300'
                                    : 'bg-amber-100 text-amber-700 border-amber-300'
                              )}
                            >
                              #{rec.rank}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground">
                                  {rec.technician.name}
                                </span>
                                <span
                                  className={cn(
                                    'px-1.5 py-0.5 rounded text-[10px] font-bold',
                                    rec.technician.status === 'available'
                                      ? 'bg-green-100 text-green-700'
                                      : rec.technician.status === 'busy'
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                  )}
                                >
                                  {rec.technician.status.toUpperCase()}
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {config.label}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            {/* Match score */}
                            <div className="text-center">
                              <div
                                className={cn(
                                  'text-xl font-bold',
                                  rec.match_score >= 85
                                    ? 'text-green-600'
                                    : rec.match_score >= 70
                                      ? 'text-yellow-600'
                                      : 'text-orange-600'
                                )}
                              >
                                {rec.match_score}
                              </div>
                              <div className="text-[10px] text-muted-foreground">
                                SCORE
                              </div>
                            </div>

                            {/* Assign button */}
                            <button
                              onClick={() => handleAssign(rec.technician)}
                              disabled={!!assignedTechId}
                              className={cn(
                                'px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5',
                                isAssigned
                                  ? 'bg-green-600 text-white cursor-default'
                                  : assignedTechId
                                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                              )}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              {isAssigned ? 'Assigned' : 'Assign'}
                            </button>
                          </div>
                        </div>

                        {/* Stats row */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                            <span>
                              {rec.technician.region} ({rec.technician.distance_km} km)
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 flex-shrink-0" />
                            <span>ETA ~{rec.technician.eta_mins} min</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <TrendingUp className="h-3.5 w-3.5 flex-shrink-0" />
                            <span>
                              {(rec.technician.first_time_fix_rate * 100).toFixed(0)}% fix
                              rate
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Briefcase className="h-3.5 w-3.5 flex-shrink-0" />
                            <span>
                              {rec.technician.current_workload} active ·{' '}
                              {rec.technician.years_experience}y exp
                            </span>
                          </div>
                        </div>

                        {/* Skills & Certs */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {rec.technician.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-medium flex items-center gap-1"
                            >
                              <Star className="h-2.5 w-2.5" />
                              {skill}
                            </span>
                          ))}
                          {rec.technician.certifications.map((cert) => (
                            <span
                              key={cert}
                              className="px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-[10px] font-medium flex items-center gap-1"
                            >
                              <Shield className="h-2.5 w-2.5" />
                              {cert}
                            </span>
                          ))}
                        </div>

                        {/* AI Reasoning */}
                        <div className="p-2.5 rounded-md bg-background/80 border border-border">
                          <div className="flex items-start gap-2">
                            <Brain className="h-3.5 w-3.5 text-violet-500 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {rec.reasoning}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
