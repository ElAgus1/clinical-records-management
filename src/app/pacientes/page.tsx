import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus, Search, Filter, LayoutGrid, List } from 'lucide-react';
import { obtenerPacientes } from '@/app/actions';
import { getAuthenticatedUser } from '@/lib/supabase/auth';
import { ThemeToggle } from '@/components/ThemeToggle';
import { format } from 'date-fns';
import { PacientesGrid } from '@/components/pacientes/pacientes-grid';
import type { PacienteListItem } from '@/repositories/paciente.repository';

export const dynamic = 'force-dynamic';

function PacientesList({ pacientes }: { pacientes: PacienteListItem[] }) {
  if (pacientes.length === 0) {
    return (
      <div className="text-center py-16 bg-bg-primary rounded-xl border border-border-subtle">
        <h3 className="text-lg font-semibold text-text-primary">No hay pacientes registrados</h3>
        <p className="text-text-secondary mt-2 mb-6">Comienza creando tu primer historial clínico.</p>
        <Link href="/pacientes/nuevo" className="btn-primary inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Nuevo Paciente
        </Link>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-primary overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-text-muted uppercase bg-bg-tertiary border-b border-border-subtle">
            <tr>
              <th className="px-6 py-4 font-semibold">Paciente</th>
              <th className="px-6 py-4 font-semibold">Edad</th>
              <th className="px-6 py-4 font-semibold">Teléfono</th>
              <th className="px-6 py-4 font-semibold">Sesiones</th>
              <th className="px-6 py-4 font-semibold">Registro</th>
              <th className="px-6 py-4 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {pacientes.map((paciente) => (
              <tr key={paciente.id} className="hover:bg-bg-tertiary/50 transition-colors group">
                <td className="px-6 py-4 font-medium text-text-primary">
                  <Link href={`/pacientes/${paciente.id}`} className="hover:text-brand-600 transition-colors">
                    {paciente.nombreCompleto}
                  </Link>
                </td>
                <td className="px-6 py-4 text-text-secondary">
                  {paciente.fechaNacimiento ? Math.floor((new Date().getTime() - new Date(paciente.fechaNacimiento).getTime()) / 31536000000) : '-'} años
                </td>
                <td className="px-6 py-4 text-text-secondary">{paciente.telefono || '-'}</td>
                <td className="px-6 py-4 text-text-secondary">{paciente._count?.sesiones || 0}</td>
                <td className="px-6 py-4 text-text-secondary">{format(new Date(paciente.createdAt), 'dd/MM/yyyy')}</td>
                <td className="px-6 py-4 text-right">
                  <Link href={`/pacientes/${paciente.id}`} className="btn-ghost btn-sm">Ver</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function PacientesPage({ searchParams }: { searchParams: Promise<{ estado?: string; view?: string }> }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  const { estado, view } = await searchParams;
  const status = estado === 'archived' || estado === 'all' ? estado : 'active';
  const currentView = view === 'grid' ? 'grid' : 'table';

  const result = await obtenerPacientes(status);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Pacientes</h1>
          <p className="text-text-secondary mt-1">Gestión integral de tu historial clínico.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/pacientes?estado=${status}&view=${currentView === 'table' ? 'grid' : 'table'}`} className="btn-secondary p-2">
            {currentView === 'table' ? <LayoutGrid className="h-5 w-5" /> : <List className="h-5 w-5" />}
          </Link>
          <ThemeToggle />
          <Link href="/pacientes/nuevo" className="btn-primary flex items-center gap-2">
            <Plus className="h-4 w-4" /> Nuevo Paciente
          </Link>
        </div>
      </header>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input type="search" placeholder="Buscar por nombre..." className="input pl-10 w-full" />
        </div>
        <form method="get" className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <select name="estado" defaultValue={status} className="input pl-10 pr-8 appearance-none">
              <option value="active">Activos</option>
              <option value="archived">Archivados</option>
              <option value="all">Todos</option>
            </select>
          </div>
          <button type="submit" className="btn-secondary">Filtrar</button>
        </form>
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse bg-bg-tertiary rounded-xl" />}>
        {result.success && (
          currentView === 'table' ?
            <PacientesList pacientes={result.data} /> :
            <PacientesGrid pacientes={result.data} />
        )}
      </Suspense>
    </div>
  );
}
