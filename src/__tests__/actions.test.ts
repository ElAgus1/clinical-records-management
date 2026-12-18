import {
  crearPaciente,
  actualizarPaciente,
  guardarAnamnesis,
  agregarSesion,
  agregarCita
} from '../app/actions';
import { pacienteService } from '@/services/paciente.service';
import { sesionService } from '@/services/sesion.service';
import { citaService } from '@/services/cita.service';
import { getAuthenticatedUser } from '@/lib/supabase/auth';
import { revalidatePath } from 'next/cache';
import type { AnamnesisFormData, CitaFormData, PacienteFormData, SesionFormData } from '@/lib/schemas';

jest.mock('@/services/paciente.service');
jest.mock('@/services/sesion.service');
jest.mock('@/services/cita.service');
jest.mock('@/lib/supabase/auth');
jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}));

describe('Server Actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({ id: 'user-123' });
  });

  describe('crearPaciente', () => {
    it('successfully creates a patient', async () => {
      const mockPaciente = { id: 'p1' };
      (pacienteService.crearPaciente as jest.Mock).mockResolvedValue(mockPaciente);

      const formData: PacienteFormData = {
        nombreCompleto: 'John Doe',
        tipoPaciente: 'ADULTO',
        fechaNacimiento: '1990-01-01'
      };
      const result = await crearPaciente(formData);

      expect(result).toEqual({ success: true, data: { id: 'p1' } });
      expect(revalidatePath).toHaveBeenCalledWith('/pacientes');
    });
  });

  describe('actualizarPaciente', () => {
    it('successfully updates a patient', async () => {
      (pacienteService.actualizarPaciente as jest.Mock).mockResolvedValue(null);

      const formData: PacienteFormData & { id: string } = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        nombreCompleto: 'John Doe',
        tipoPaciente: 'ADULTO'
      };
      const result = await actualizarPaciente(formData);

      expect(result).toEqual({ success: true, data: null });
      expect(revalidatePath).toHaveBeenCalledWith('/pacientes');
    });
  });

  describe('guardarAnamnesis', () => {
    it('successfully saves anamnesis', async () => {
      (pacienteService.guardarAnamnesis as jest.Mock).mockResolvedValue(null);

      const data: AnamnesisFormData = {
        historiaVital: {
          primaria: { academico: '', social: '', familiar: '' },
          secundario: { academico: '', social: '', familiar: '' },
          actualidad: { academico: '', social: '', familiar: '' }
        }
      };
      const result = await guardarAnamnesis('p1', data);

      expect(result).toEqual({ success: true, data: null });
      expect(revalidatePath).toHaveBeenCalledWith('/pacientes/p1');
    });
  });

  describe('agregarSesion', () => {
    it('successfully adds a session', async () => {
      (sesionService.agregarSesion as jest.Mock).mockResolvedValue({ id: 's1' });

      const formData: SesionFormData = {
        pacienteId: '123e4567-e89b-12d3-a456-426614174000',
        fechaSesion: '2023-10-01',
        notasClinicas: 'Esto es una nota clinica muy larga'
      };
      const result = await agregarSesion(formData);

      expect(result).toEqual({ success: true, data: { id: 's1' } });
      expect(revalidatePath).toHaveBeenCalledWith('/pacientes/123e4567-e89b-12d3-a456-426614174000');
    });
  });

  describe('agregarCita', () => {
    it('successfully adds a cita', async () => {
      (citaService.agregarCita as jest.Mock).mockResolvedValue({ id: 'c1' });

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const formData: CitaFormData = {
        pacienteId: '123e4567-e89b-12d3-a456-426614174000',
        fechaCita: tomorrow.toISOString()
      };
      const result = await agregarCita(formData);

      expect(result).toEqual({ success: true, data: { id: 'c1' } });
      expect(revalidatePath).toHaveBeenCalledWith('/pacientes/123e4567-e89b-12d3-a456-426614174000');
    });
  });
});
