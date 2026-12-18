import { citaRepository } from '@/repositories/cita.repository';
import { pacienteRepository } from '@/repositories/paciente.repository';
import { CitaFormData } from '@/lib/schemas';

export const citaService = {
  async agregarCita(userId: string, data: CitaFormData) {
    const paciente = await pacienteRepository.findByIdAndUser(data.pacienteId, userId);
    if (!paciente) throw new Error('Paciente no encontrado');

    return await citaRepository.create(data.pacienteId, data);
  },

  async actualizarCita(id: string, userId: string, data: CitaFormData) {
    const cita = await citaRepository.findFirst(id, userId);
    if (!cita) throw new Error('Cita no encontrada');

    return await citaRepository.update(id, data);
  },

  async eliminarCita(id: string, userId: string) {
    const cita = await citaRepository.findFirst(id, userId);
    if (!cita) throw new Error('Cita no encontrada');

    return await citaRepository.delete(id);
  }
};
