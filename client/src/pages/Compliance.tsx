import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, CheckCircle2, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function Compliance() {
  const { user } = useAuth();
  const { data: events, refetch } = trpc.compliance.events.useQuery();
  const updateMutation = trpc.compliance.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Compliance event updated");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update event");
    },
  });

  const handleToggleComplete = (eventId: number, completed: boolean) => {
    updateMutation.mutate({
      eventId,
      completed: !completed,
    });
  };

  // Separate events by status
  const completedEvents = events?.filter(e => e.completed) || [];
  const upcomingEvents = events?.filter(e => !e.completed) || [];

  // Sort by due date
  const sortedUpcoming = [...upcomingEvents].sort((a, b) => 
    new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  const sortedCompleted = [...completedEvents].sort((a, b) => 
    new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
  );

  // Calculate days until due
  const getDaysUntilDue = (dueDate: Date | string) => {
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    const diff = due.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const getUrgencyColor = (daysUntilDue: number) => {
    if (daysUntilDue < 0) return "bg-red-500/20 text-red-300 border-red-500/50";
    if (daysUntilDue <= 7) return "bg-orange-500/20 text-orange-300 border-orange-500/50";
    if (daysUntilDue <= 30) return "bg-yellow-500/20 text-yellow-300 border-yellow-500/50";
    return "bg-green-500/20 text-green-300 border-green-500/50";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-8">
      {/* Background glow effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-2 gradient-text">Compliance Calendar</h1>
          <p className="text-slate-400">Track SARS and CIPC deadlines</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Upcoming Deadlines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-400">{upcomingEvents.length}</div>
              <p className="text-xs text-slate-400 mt-1">Tasks to complete</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{completedEvents.length}</div>
              <p className="text-xs text-slate-400 mt-1">Compliance tasks done</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-300">Overdue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-400">
                {upcomingEvents.filter(e => getDaysUntilDue(e.dueDate) < 0).length}
              </div>
              <p className="text-xs text-slate-400 mt-1">Urgent attention needed</p>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Events */}
        {sortedUpcoming.length > 0 && (
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                Upcoming Deadlines
              </CardTitle>
              <CardDescription>
                {sortedUpcoming.length} deadline{sortedUpcoming.length !== 1 ? "s" : ""} to manage
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sortedUpcoming.map((event) => {
                const daysUntilDue = getDaysUntilDue(event.dueDate);
                const isOverdue = daysUntilDue < 0;
                
                return (
                  <div
                    key={event.id}
                    className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-slate-600/50 transition-colors"
                  >
                    <Checkbox
                      checked={event.completed === 1}
                      onCheckedChange={() => handleToggleComplete(event.id, event.completed === 1)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-1">{event.title}</h3>
                      <p className="text-sm text-slate-400 mb-2">{event.description}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          event.category === 'sars' ? 'bg-cyan-500/20 text-cyan-300' :
                          event.category === 'cipc' ? 'bg-orange-500/20 text-orange-300' :
                          'bg-slate-500/20 text-slate-300'
                        }`}>
                          {event.category.toUpperCase()}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(daysUntilDue)}`}>
                          {isOverdue 
                            ? `${Math.abs(daysUntilDue)} days overdue` 
                            : daysUntilDue === 0 
                            ? 'Due today'
                            : `${daysUntilDue} days left`
                          }
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">
                        Due: {new Date(event.dueDate).toLocaleDateString('en-ZA')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Completed Events */}
        {sortedCompleted.length > 0 && (
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                Completed Tasks
              </CardTitle>
              <CardDescription>
                {sortedCompleted.length} completed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sortedCompleted.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-4 p-4 bg-slate-800/30 rounded-lg border border-slate-700/30 opacity-75"
                >
                  <Checkbox
                    checked={event.completed === 1}
                    onCheckedChange={() => handleToggleComplete(event.id, event.completed === 1)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-400 line-through mb-1">{event.title}</h3>
                    <p className="text-sm text-slate-500 mb-2">{event.description}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        event.category === 'sars' ? 'bg-cyan-500/20 text-cyan-300' :
                        event.category === 'cipc' ? 'bg-orange-500/20 text-orange-300' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>
                        {event.category.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      Completed: {new Date(event.dueDate).toLocaleDateString('en-ZA')}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {upcomingEvents.length === 0 && completedEvents.length === 0 && (
          <Card className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg shadow-2xl text-center py-12">
            <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-400">No compliance events scheduled</p>
          </Card>
        )}
      </div>
    </div>
  );
}
