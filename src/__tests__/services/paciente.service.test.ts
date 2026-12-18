import { pacienteService } from '@/services/paciente.service';
import { pacienteRepository } from '@/repositories/paciente.repository';
import { anamnesisRepository } from '@/repositories/anamnesis.repository';
import type { AnamnesisFormData, PacienteFormData } from '@/lib/schemas';

jest.mock('@/repositories/paciente.repository');
jest.mock('@/repositories/anamnesis.repository');

describe('pacienteService', () => {
  const mockUserId = 'user-123';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const pacienteData: PacienteFormData = {
    nombreCompleto: 'Test Paciente',
    tipoPaciente: 'ADULTO',
  };
  const anamnesisData: AnamnesisFormData = {
    historiaVital: {
      primaria: { academico: '', social: '', familiar: '' },
      secundario: { academico: '', social: '', familiar: '' },
      actualidad: { academico: '', social: '', familiar: '' },
    },
  };

  describe('crearPaciente', () => {
    it('should call repository.create with correct parameters', async () => {
      const mockData = pacienteData;
      (pacienteRepository.create as jest.Mock).mockResolvedValue({ id: 'p-1' });

      const result = await pacienteService.crearPaciente(mockUserId, mockData);

      expect(pacienteRepository.create).toHaveBeenCalledWith(mockUserId, mockData, expect.any(Object));
      expect(result).toEqual({ id: 'p-1' });
    });
  });

  describe('guardarAnamnesis', () => {
    it('should throw error if patient not found', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue(null);

      await expect(pacienteService.guardarAnamnesis('p-1', mockUserId, anamnesisData))
        .rejects.toThrow('Paciente no encontrado');
    });

    it('should call anamnesisRepository.upsert if patient found', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue({ id: 'p-1' });
      (anamnesisRepository.upsert as jest.Mock).mockResolvedValue({ id: 'a-1' });

      const result = await pacienteService.guardarAnamnesis('p-1', mockUserId, anamnesisData);

      expect(anamnesisRepository.upsert).toHaveBeenCalledWith('p-1', anamnesisData);
      expect(result).toEqual({ id: 'a-1' });
    });
  });

  describe('actualizarPaciente', () => {
    it('should throw error if patient not found', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue(null);

      await expect(pacienteService.actualizarPaciente('p-1', mockUserId, pacienteData))
        .rejects.toThrow('Paciente no encontrado');
    });

    it('should update patient if found', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue({ id: 'p-1' });
      (pacienteRepository.update as jest.Mock).mockResolvedValue({ id: 'p-1', nombreCompleto: 'Updated' });

      const updatedPaciente: PacienteFormData = { ...pacienteData, nombreCompleto: 'Updated' };
      const result = await pacienteService.actualizarPaciente('p-1', mockUserId, updatedPaciente);

      expect(pacienteRepository.update).toHaveBeenCalledWith('p-1', updatedPaciente);
      expect(result.nombreCompleto).toBe('Updated');
    });
  });
});
