import { pacienteRepository } from '@/repositories/paciente.repository';
import { anamnesisRepository } from '@/repositories/anamnesis.repository';
import { PacienteFormData, AnamnesisFormData } from '@/lib/schemas';
import prisma from '@/lib/prisma';

export const pacienteService = {
  async crearPaciente(userId: string, data: PacienteFormData) {
    // Aquí podemos agregar reglas de negocio, validaciones cruzadas, etc.
    return await pacienteRepository.create(userId, data, {
      observacionPadresPrimeraConsulta: data.observacionPadresPrimeraConsulta,
      primeraConsultaMenor: data.primeraConsultaMenor,
    });
  },

  async actualizarPaciente(id: string, userId: string, data: PacienteFormData) {
    const existing = await pacienteRepository.findByIdAndUser(id, userId);
    if (!existing) throw new Error('Paciente no encontrado');

    return await pacienteRepository.update(id, data);
  },

  async guardarAnamnesis(pacienteId: string, userId: string, data: AnamnesisFormData) {
    const existing = await pacienteRepository.findByIdAndUser(pacienteId, userId);
    if (!existing) throw new Error('Paciente no encontrado');

    return await anamnesisRepository.upsert(pacienteId, data);
  },

  async obtenerPacientes(userId: string, status?: 'active' | 'archived' | 'all') {
    return await pacienteRepository.findAll(userId, status);
  },

  async obtenerPacientePorId(id: string, userId: string) {
    return await pacienteRepository.findDetailByIdAndUser(id, userId);
  },

  async archivarPaciente(id: string, userId: string) {
    const existing = await pacienteRepository.findByIdAndUser(id, userId);
    if (!existing) throw new Error('Paciente no encontrado');

    return await prisma.paciente.update({
      where: { id },
      data: { archivado: true },
    });
  }
};
