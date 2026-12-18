import { sesionRepository } from '@/repositories/sesion.repository';
import { pacienteRepository } from '@/repositories/paciente.repository';
import { SesionFormData } from '@/lib/schemas';

export const sesionService = {
  async agregarSesion(userId: string, data: SesionFormData) {
    const paciente = await pacienteRepository.findByIdAndUser(data.pacienteId, userId);
    if (!paciente) throw new Error('Paciente no encontrado');

    return await sesionRepository.create(data.pacienteId, data);
  },

  async actualizarSesion(id: string, userId: string, data: SesionFormData) {
    const sesion = await sesionRepository.findFirst(id, userId);
    if (!sesion) throw new Error('Sesión no encontrada');

    return await sesionRepository.update(id, data);
  },

  async eliminarSesion(id: string, userId: string) {
    const sesion = await sesionRepository.findFirst(id, userId);
    if (!sesion) throw new Error('Sesión no encontrada');

    return await sesionRepository.delete(id);
  }
};
