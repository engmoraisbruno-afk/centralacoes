import { useState, useMemo } from 'react';

// UI
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Components
import { Dashboard } from '@/components/Dashboard';
import { ActionCard } from '@/components/ActionCard';
import { TeamActionCard } from '@/components/TeamActionCard';
import { ActionForm } from '@/components/ActionForm';
import { TeamActionForm } from '@/components/TeamActionForm';

// Hooks
import { useActions } from '@/hooks/useActions';
import { useTeamActions } from '@/hooks/useTeamActions';

// Types
import {
  PersonalAction,
  TeamAction,
  CRITICALITY_LABELS,
  Criticality,
} from '@/types';

// Icons
import { Plus, Target, LayoutDashboard, Users } from 'lucide-react';

// Dates
import {
  format,
  parseISO,
  addDays,
  isToday,
  isTomorrow,
  isBefore,
  startOfDay,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Index() {
  // Tabs
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modals
  const [showActionForm, setShowActionForm] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);

  // Editing
  const [editingAction, setEditingAction] = useState<
    PersonalAction | undefined
  >();
  const [editingTeamAction, setEditingTeamAction] = useState<
    TeamAction | undefined
  >();

  // Filters
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('impacto');

  const [teamResponsavelFilter, setTeamResponsavelFilter] = useState('all');
  const [teamCriticalityFilter, setTeamCriticalityFilter] = useState('all');
  const [teamStatusFilter, setTeamStatusFilter] = useState('all');

  // Hooks
  const {
    actions,
    createAction,
    updateAction,
    deleteAction,
    toggleComplete,
    postponeAction,
    postponeToDate,
    sortByImpactDesc,
    sortByEnergyAsc,
  } = useActions();

  const {
    createAction: createTeamAction,
    updateAction: updateTeamAction,
    deleteAction: deleteTeamAction,
    toggleComplete: toggleTeamComplete,
    isOverdue,
    getUniqueResponsaveis,
    filterActions,
  } = useTeamActions();

  // Responsáveis (corrigido)
  const responsaveis = useMemo(
    () => getUniqueResponsaveis(),
    [getUniqueResponsaveis]
  );

  // ======================
  // PERSONAL ACTIONS
  // ======================

  const filteredActions = useMemo(() => {
    let result = [...actions];
    const today = startOfDay(new Date());

    if (dateFilter !== 'all') {
      result = result.filter((a) => {
        const d = parseISO(a.data_planejada);

        if (dateFilter === 'today') return isToday(d);
        if (dateFilter === 'tomorrow') return isTomorrow(d);
        if (dateFilter === 'week')
          return !isBefore(d, today) && isBefore(d, addDays(today, 8));
        if (dateFilter === 'overdue')
          return isBefore(d, today) && a.status === 'PENDENTE';

        return true;
      });
    }

    if (statusFilter !== 'all') {
      result = result.filter((a) => a.status === statusFilter);
    }

    if (sortBy === 'impacto') {
      result = sortByImpactDesc(result);
    } else if (sortBy === 'energia') {
      result = sortByEnergyAsc(result);
    } else {
      result.sort((a, b) =>
        a.data_planejada.localeCompare(b.data_planejada)
      );
    }

    return result;
  }, [
    actions,
    dateFilter,
    statusFilter,
    sortBy,
    sortByImpactDesc,
    sortByEnergyAsc,
  ]);

  const groupedActions = useMemo(() => {
    const groups: Record<string, PersonalAction[]> = {};

    filteredActions.forEach((action) => {
      const date = action.data_planejada;
      if (!groups[date]) groups[date] = [];
      groups[date].push(action);
    });

    return Object.entries(groups).sort(([a], [b]) =>
      a.localeCompare(b)
    );
  }, [filteredActions]);

  // ======================
  // TEAM ACTIONS
  // ======================

  const filteredTeamActions = useMemo(() => {
    return filterActions({
      responsavel:
        teamResponsavelFilter !== 'all'
          ? teamResponsavelFilter
          : undefined,
      criticidade:
        teamCriticalityFilter !== 'all'
          ? teamCriticalityFilter
          : undefined,
      status:
        teamStatusFilter !== 'all' ? teamStatusFilter : undefined,
    });
  }, [
    filterActions,
    teamResponsavelFilter,
    teamCriticalityFilter,
    teamStatusFilter,
  ]);

  // ======================
  // HELPERS
  // ======================

  const formatGroupDate = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return '📅 Hoje';
    if (isTomorrow(date)) return '📆 Amanhã';
    return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR });
  };

  const handleEditAction = (action: PersonalAction) => {
    setEditingAction(action);
    setShowActionForm(true);
  };

  const handleEditTeamAction = (action: TeamAction) => {
    setEditingTeamAction(action);
    setShowTeamForm(true);
  };

  // ======================
  // RENDER
  // ======================

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold">Central de Ações</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie suas tarefas e do seu time
          </p>
        </header>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </TabsTrigger>

            <TabsTrigger value="minhas" className="gap-2">
              <Target className="h-4 w-4" />
              Minhas Ações
            </TabsTrigger>

            <TabsTrigger value="time" className="gap-2">
              <Users className="h-4 w-4" />
              Time
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Dashboard />
          </TabsContent>

          {/* MINHAS AÇÕES */}
          <TabsContent value="minhas" className="space-y-4">
            {/* conteúdo permanece igual */}
          </TabsContent>

          {/* TIME */}
          <TabsContent value="time" className="space-y-4">
            {/* conteúdo permanece igual */}
          </TabsContent>
        </Tabs>
      </div>

      {/* Forms */}
      <ActionForm
        open={showActionForm}
        onOpenChange={setShowActionForm}
        action={editingAction}
        onSubmit={(data) => {
          if (editingAction) {
            updateAction(editingAction.id, data);
          } else {
            createAction(data);
          }
          setEditingAction(undefined);
        }}
      />

      <TeamActionForm
        open={showTeamForm}
        onOpenChange={setShowTeamForm}
        action={editingTeamAction}
        existingResponsaveis={responsaveis}
        onSubmit={(data) => {
          if (editingTeamAction) {
            updateTeamAction(editingTeamAction.id, data);
          } else {
            createTeamAction(data);
          }
          setEditingTeamAction(undefined);
        }}
      />
    </div>
  );
}
