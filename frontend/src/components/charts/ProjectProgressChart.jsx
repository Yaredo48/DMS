import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, Area, AreaChart } from 'recharts';
import { format } from 'date-fns';
import ChartFallback from './ChartFallback';

// Premium HSL color palette aligned with index.css
const CHART_COLORS = {
  primary: 'hsl(222, 65%, 25%)',
  primaryLight: 'hsl(217, 91%, 60%)',
  primaryDark: 'hsl(222, 70%, 15%)',
  accent: 'hsl(171, 77%, 40%)',
  warning: 'hsl(35, 92%, 55%)',
  success: 'hsl(152, 76%, 39%)',
  danger: 'hsl(0, 72%, 51%)',
  info: 'hsl(201, 96%, 32%)',
  gray: 'hsl(215, 13%, 70%)',
  textSecondary: 'hsl(215, 16%, 47%)',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-white/10 text-white min-w-[160px]">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 border-b border-white/5 pb-2">{label || 'Metric Node'}</p>
        <div className="space-y-1.5">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-xs font-bold text-slate-200">{entry.name}:</span>
              </div>
              <span className="text-xs font-black font-mono">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const ProjectStatusPieChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return <ChartFallback title="Project Status" message="No project data available" />;
  }

  const chartData = [
    { name: 'Completed', value: data.filter(p => p.status === 'Completed').length, color: CHART_COLORS.success },
    { name: 'In Progress', value: data.filter(p => p.status === 'In Progress').length, color: CHART_COLORS.primaryLight },
    { name: 'Not Started', value: data.filter(p => p.status === 'Not Started').length, color: CHART_COLORS.gray },
    { name: 'On Hold', value: data.filter(p => p.status === 'On Hold').length, color: CHART_COLORS.warning },
  ].filter(item => item.value > 0);

  if (chartData.length === 0) {
    return <ChartFallback title="Project Status" message="No projects found" />;
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TaskPriorityBarChart = ({ data = [] }) => {
  const chartData = [
    { priority: 'Critical', count: data.filter(t => t.priority === 'Critical').length, color: CHART_COLORS.danger },
    { priority: 'High', count: data.filter(t => t.priority === 'High').length, color: CHART_COLORS.warning },
    { priority: 'Medium', count: data.filter(t => t.priority === 'Medium').length, color: 'hsl(199, 89%, 48%)' },
    { priority: 'Low', count: data.filter(t => t.priority === 'Low').length, color: CHART_COLORS.success },
  ];

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(214, 32%, 91%)" />
          <XAxis 
            dataKey="priority" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(210, 40%, 96%)' }} />
          <Bar dataKey="count" radius={[12, 12, 0, 0]} barSize={40}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const DivisionPerformanceChart = ({ data = [] }) => {
  const chartData = data.map(division => ({
    name: division.division || 'Unknown',
    projects: division.projects || 0,
    activeProjects: division.activeProjects || 0,
    tasks: division.tasks || 0,
    professionals: division.professionals || 0,
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(214, 32%, 91%)" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(210, 40%, 96%)' }} />
          <Legend 
            verticalAlign="top" 
            align="right"
            iconType="circle"
            formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{value}</span>}
          />
          <Bar dataKey="projects" fill={CHART_COLORS.primaryLight} radius={[6, 6, 0, 0]} name="TOTAL LEDGER" barSize={24} />
          <Bar dataKey="activeProjects" fill={CHART_COLORS.accent} radius={[6, 6, 0, 0]} name="ACTIVE NODES" barSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TaskTimelineChart = ({ data = [] }) => {
  const chartData = data
    .filter(task => task.dueDate)
    .map(task => ({
      date: format(new Date(task.dueDate), 'MMM dd'),
      count: 1,
    }))
    .reduce((acc, curr) => {
      const existing = acc.find(item => item.date === curr.date);
      if (existing) {
        existing.count += 1;
      } else {
        acc.push(curr);
      }
      return acc;
    }, [])
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={CHART_COLORS.primaryLight} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={CHART_COLORS.primaryLight} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(214, 32%, 91%)" />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="count" 
            stroke={CHART_COLORS.primaryLight} 
            strokeWidth={4}
            fillOpacity={1} 
            fill="url(#colorCount)" 
            name="NODE DENSITY"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ProductivityAreaChart = ({ data = [] }) => {
  const chartData = data.map(item => ({
    month: item.month,
    completed: item.completedTasks || 0,
    created: item.createdTasks || 0,
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(214, 32%, 91%)" />
          <XAxis 
            dataKey="month" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="completed" 
            stackId="1"
            stroke={CHART_COLORS.success} 
            fill={CHART_COLORS.success}
            fillOpacity={0.2}
            name="FINALIZED"
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            dataKey="created" 
            stackId="1"
            stroke={CHART_COLORS.primaryLight} 
            fill={CHART_COLORS.primaryLight}
            fillOpacity={0.2}
            name="INITIALIZED"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TeamWorkloadChart = ({ data = [] }) => {
  const chartData = data.map(member => ({
    name: member.name || 'Unknown',
    assigned: member.assignedTasks || 0,
    completed: member.completedTasks || 0,
    inProgress: member.inProgressTasks || 0,
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(214, 32%, 91%)" />
          <XAxis 
            type="number" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <YAxis 
            dataKey="name" 
            type="category" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
            width={80}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(210, 40%, 96%)' }} />
          <Legend 
            verticalAlign="top" 
            align="right"
            iconType="circle"
            formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{value}</span>}
          />
          <Bar dataKey="inProgress" stackId="a" fill={CHART_COLORS.primaryLight} radius={[0, 0, 0, 0]} name="ACTIVE" barSize={16} />
          <Bar dataKey="completed" stackId="a" fill={CHART_COLORS.success} radius={[0, 4, 4, 0]} name="FINALIZED" barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ProjectProgressChart = ({ data = [] }) => {
  const chartData = data.map(project => ({
    name: project.name || 'Unknown',
    progress: project.progress || 0,
    status: project.status,
  }));

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return CHART_COLORS.success;
      case 'In Progress': return CHART_COLORS.primaryLight;
      case 'On Hold': return CHART_COLORS.warning;
      default: return CHART_COLORS.gray;
    }
  };

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(214, 32%, 91%)" />
          <XAxis 
            type="number" 
            domain={[0, 100]} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <YAxis 
            dataKey="name" 
            type="category" 
            width={120} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: CHART_COLORS.textSecondary, fontSize: 10, fontWeight: 800 }} 
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(210, 40%, 96%)' }} />
          <Bar dataKey="progress" radius={[0, 8, 8, 0]} barSize={20}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default {
  ProjectStatusPieChart,
  TaskPriorityBarChart,
  DivisionPerformanceChart,
  TaskTimelineChart,
  ProductivityAreaChart,
  TeamWorkloadChart,
  ProjectProgressChart,
};
