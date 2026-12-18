import prisma from '@/lib/prisma';
import { AnamnesisFormData } from '@/lib/schemas';

export const anamnesisRepository = {
  async upsert(pacienteId: string, data: AnamnesisFormData, genogramaPath?: string | null) {
    return prisma.anamnesis.upsert({
      where: { pacienteId },
      create: {
        pacienteId,
        antecedentesMedicos: data.antecedentesMedicos?.trim() || null,
        observacionPadresPrimeraConsulta: data.observacionPadresPrimeraConsulta?.trim() || null,
        primeraConsultaMenor: data.primeraConsultaMenor?.trim() || null,
        historiaVital: data.historiaVital,
        genogramaPath: genogramaPath || null,
      },
      update: {
        antecedentesMedicos: data.antecedentesMedicos?.trim() || null,
        observacionPadresPrimeraConsulta: data.observacionPadresPrimeraConsulta?.trim() || null,
        primeraConsultaMenor: data.primeraConsultaMenor?.trim() || null,
        historiaVital: data.historiaVital,
        ...(genogramaPath !== undefined ? { genogramaPath } : {}),
      },
    });
  },

  async findByPacienteId(pacienteId: string, userId: string) {
    return prisma.anamnesis.findFirst({
      where: { pacienteId, paciente: { userId } },
      select: { genogramaPath: true },
    });
  },

  async updateGenogramaPath(pacienteId: string, path: string | null) {
    return prisma.anamnesis.upsert({
      where: { pacienteId },
      create: { pacienteId, genogramaPath: path },
      update: { genogramaPath: path },
    });
  }
};
