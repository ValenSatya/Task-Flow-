"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card } from "@/components/ui/card"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { CheckCircle2, CircleDashed, AlertCircle, Calendar } from "lucide-react"

export default function DashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics').then(res => res.json()),
      fetch('/api/user/profile').then(res => res.json())
    ])
    .then(([analyticsData, profileData]) => {
      setStats(analyticsData)
      if (!profileData.error) setProfile(profileData)
      setLoading(false)
    })
    .catch(err => {
      console.error(err)
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="p-8 flex justify-center items-center h-full text-ink-500">Loading your workspace analytics...</div>
  if (!stats) return <div className="p-8 text-ink-500">No data available. Create some tasks to see analytics!</div>

  const { total, completed, overdue, upcoming, statusData, priorityData } = stats

  const COLORS = ['#8A8A93', '#4F46E5', '#16A34A'] // TODO, IN_PROGRESS, DONE
  const PRIORITY_COLORS = { LOW: '#8A8A93', MEDIUM: '#3B82F6', HIGH: '#D97706', URGENT: '#DC2626' }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-ink-900 mb-2">Welcome back, {profile?.username || session?.user?.name || 'User'}! 👋</h1>
        <p className="text-ink-500">Here's a quick overview of your workspaces and tasks.</p>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 border-l-4 border-l-accent-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent-100 rounded-lg text-accent-600"><CircleDashed className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-ink-500">Total Tasks</p>
              <h3 className="text-2xl font-bold text-ink-900">{total}</h3>
            </div>
          </div>
        </Card>
        
        <Card className="p-6 border-l-4 border-l-[#16A34A]">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#16A34A]/10 rounded-lg text-[#16A34A]"><CheckCircle2 className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-ink-500">Completed</p>
              <h3 className="text-2xl font-bold text-ink-900">{completed}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-[#DC2626]">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#DC2626]/10 rounded-lg text-[#DC2626]"><AlertCircle className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-ink-500">Overdue</p>
              <h3 className="text-2xl font-bold text-ink-900">{overdue}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-[#3B82F6]">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#3B82F6]/10 rounded-lg text-[#3B82F6]"><Calendar className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-ink-500">Due Soon</p>
              <h3 className="text-2xl font-bold text-ink-900">{upcoming}</h3>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-ink-900 mb-6">Tasks by Status</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--ink-0)', borderColor: 'var(--ink-150)', color: 'var(--ink-900)' }}
                  itemStyle={{ color: 'var(--ink-900)' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-ink-900 mb-6">Tasks by Priority</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <XAxis dataKey="name" stroke="var(--ink-500)" fontSize={12} />
                <YAxis stroke="var(--ink-500)" fontSize={12} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--ink-0)', borderColor: 'var(--ink-150)', color: 'var(--ink-900)' }}
                  cursor={{ fill: 'var(--ink-100)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {priorityData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={(PRIORITY_COLORS as any)[entry.name] || '#8A8A93'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  )
}
