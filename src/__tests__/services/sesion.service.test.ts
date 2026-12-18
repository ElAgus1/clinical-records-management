import { sesionService } from '@/services/sesion.service';
import { sesionRepository } from '@/repositories/sesion.repository';
import { pacienteRepository } from '@/repositories/paciente.repository';
import type { SesionFormData } from '@/lib/schemas';

jest.mock('@/repositories/sesion.repository');
jest.mock('@/repositories/paciente.repository');

describe('sesionService', () => {
  const mockUserId = 'user-123';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const sesionData: SesionFormData = {
    pacienteId: '123e4567-e89b-12d3-a456-426614174000',
    fechaSesion: '2020-01-01',
    notasClinicas: 'Notas clínicas suficientemente extensas.',
  };

  describe('agregarSesion', () => {
    it('should throw error if patient not found', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue(null);

      await expect(sesionService.agregarSesion(mockUserId, sesionData))
        .rejects.toThrow('Paciente no encontrado');
    });

    it('should create session if patient exists', async () => {
      (pacienteRepository.findByIdAndUser as jest.Mock).mockResolvedValue({ id: 'p-1' });
      (sesionRepository.create as jest.Mock).mockResolvedValue({ id: 's-1' });

      const result = await sesionService.agregarSesion(mockUserId, sesionData);

      expect(sesionRepository.create).toHaveBeenCalledWith(sesionData.pacienteId, sesionData);
      expect(result).toEqual({ id: 's-1' });
    });
  });

  describe('actualizarSesion', () => {
    it('should throw error if sesion not found', async () => {
      (sesionRepository.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(sesionService.actualizarSesion('s-1', mockUserId, sesionData))
        .rejects.toThrow('Sesión no encontrada');
    });

    it('should update sesion if found', async () => {
      (sesionRepository.findFirst as jest.Mock).mockResolvedValue({ id: 's-1' });
      (sesionRepository.update as jest.Mock).mockResolvedValue({ id: 's-1' });

      const result = await sesionService.actualizarSesion('s-1', mockUserId, sesionData);

      expect(sesionRepository.update).toHaveBeenCalledWith('s-1', sesionData);
      expect(result).toEqual({ id: 's-1' });
    });
  });
});
