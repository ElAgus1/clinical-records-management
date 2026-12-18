import { citaService } from '@/services/cita.service';
import { citaRepository } from '@/repositories/cita.repository';
import { pacienteRepository } from '@/repositories/paciente.repository';
import type { CitaFormData } from '@/lib/schemas';

jest.mock('@/repositories/cita.repository');
jest.mock('@/repositories/paciente.repository');

describe('citaService', () => {
  const mockUserId = 'user-123';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const citaData: CitaFormData = {
    pacienteId: '123e4567-e89b-12d3-a456-426614174000',
    fechaCita: '2099-01-01',
  };

  describe('agregarCita', () => {
    it('should throw error if patient not found', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue(null);

      await expect(citaService.agregarCita(mockUserId, citaData))
        .rejects.toThrow('Paciente no encontrado');
    });

    it('should create appointment if patient exists', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue({ id: 'p-1' });
      (citaRepository.create as jest.Mock).mockResolvedValue({ id: 'c-1' });

      const result = await citaService.agregarCita(mockUserId, citaData);

      expect(citaRepository.create).toHaveBeenCalledWith(citaData.pacienteId, citaData);
      expect(result).toEqual({ id: 'c-1' });
    });
  });

  describe('actualizarCita', () => {
    it('should throw error if cita not found', async () => {
      (citaRepository.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(citaService.actualizarCita('c-1', mockUserId, citaData))
        .rejects.toThrow('Cita no encontrada');
    });

    it('should update cita if found', async () => {
      (citaRepository.findFirst as jest.Mock).mockResolvedValue({ id: 'c-1' });
      (citaRepository.update as jest.Mock).mockResolvedValue({ id: 'c-1' });

      const result = await citaService.actualizarCita('c-1', mockUserId, citaData);

      expect(citaRepository.update).toHaveBeenCalledWith('c-1', citaData);
      expect(result).toEqual({ id: 'c-1' });
    });
  });
});
