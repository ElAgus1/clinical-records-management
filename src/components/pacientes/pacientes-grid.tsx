import Link from 'next/link';
import { Users, Phone, FileText, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { PacienteListItem } from '@/repositories/paciente.repository';

interface PacientesGridProps {
  pacientes: PacienteListItem[];
}

export function PacientesGrid({ pacientes }: PacientesGridProps) {
  const calcularEdad = (fechaNacimiento: Date | null): number | null => {
    if (!fechaNacimiento) return null;
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  };

  const formatearMesAnio = (fecha: Date): string => {
    return format(new Date(fecha), 'MMM yyyy', { locale: es });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" role="list" aria-label="Lista de pacientes">
      {pacientes.map((paciente) => (
        <article
          key={paciente.id}
          className="card card-interactive group relative overflow-hidden bg-bg-primary border border-border-subtle rounded-xl p-5"
          role="listitem"
        >
          <Link
            href={`/pacientes/${paciente.id}`}
            className="block h-full focus:outline-none"
          >
            <header className="flex items-start justify-between gap-3 mb-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-text-primary font-semibold text-base truncate group-hover:text-brand-600 transition-colors">
                  {paciente.nombreCompleto}
                </h3>
                <p className="text-text-secondary text-sm mt-1 flex items-center gap-1.5">
                  <span>
                    {calcularEdad(paciente.fechaNacimiento) !== null
                      ? `${calcularEdad(paciente.fechaNacimiento)} años`
                      : 'Edad no registrada'}
                  </span>
                  <span className="text-text-muted">•</span>
                  <span>{formatearMesAnio(paciente.createdAt)}</span>
                </p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                <Users className="h-5 w-5" />
              </div>
            </header>

            <div className="space-y-2.5 text-sm">
              {paciente.telefono && (
                <div className="flex items-center gap-2 text-text-secondary">
                  <Phone className="h-4 w-4 text-text-muted flex-shrink-0" />
                  <span className="truncate">{paciente.telefono}</span>
                </div>
              )}
              {paciente.motivoConsulta && (
                <div className="flex items-start gap-2 text-text-secondary">
                  <FileText className="h-4 w-4 text-text-muted flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{paciente.motivoConsulta}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-text-muted pt-2 border-t border-border-subtle">
                <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{paciente._count?.sesiones || 0} sesión{paciente._count?.sesiones !== 1 ? 'es' : ''}</span>
              </div>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
