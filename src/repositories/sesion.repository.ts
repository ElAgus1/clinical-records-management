import prisma from '@/lib/prisma';
import { SesionFormData } from '@/lib/schemas';

export const sesionRepository = {
  async create(pacienteId: string, data: SesionFormData) {
    return prisma.sesion.create({
      data: {
        pacienteId,
        fechaSesion: new Date(data.fechaSesion),
        notasClinicas: data.notasClinicas.trim(),
      },
      select: { id: true },
    });
  },

  async update(id: string, data: SesionFormData) {
    return prisma.sesion.update({
      where: { id },
      data: {
        fechaSesion: new Date(data.fechaSesion),
        notasClinicas: data.notasClinicas.trim(),
      },
    });
  },

  async delete(id: string) {
    return prisma.sesion.delete({ where: { id } });
  },

  async findFirst(id: string, userId: string) {
    return prisma.sesion.findFirst({
      where: { id, paciente: { userId } },
      select: { id: true, pacienteId: true },
    });
  }
};
