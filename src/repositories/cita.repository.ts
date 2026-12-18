import prisma from '@/lib/prisma';
import { CitaFormData } from '@/lib/schemas';

export const citaRepository = {
  async create(pacienteId: string, data: CitaFormData) {
    return prisma.cita.create({
      data: {
        pacienteId,
        fechaCita: new Date(data.fechaCita),
      },
      select: { id: true },
    });
  },

  async update(id: string, data: CitaFormData) {
    return prisma.cita.update({
      where: { id },
      data: { fechaCita: new Date(data.fechaCita) },
    });
  },

  async delete(id: string) {
    return prisma.cita.delete({ where: { id } });
  },

  async findFirst(id: string, userId: string) {
    return prisma.cita.findFirst({
      where: { id, paciente: { userId } },
      select: { id: true, pacienteId: true },
    });
  }
};
