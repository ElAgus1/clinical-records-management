import prisma from '@/lib/prisma';
import { PacienteFormData } from '@/lib/schemas';

export const pacienteRepository = {
  async create(userId: string, data: PacienteFormData, anamnesisData?: { observacionPadresPrimeraConsulta?: string | null; primeraConsultaMenor?: string | null }) {
    return prisma.paciente.create({
      data: {
        userId,
        nombreCompleto: data.nombreCompleto.trim(),
        tipoPaciente: data.tipoPaciente,
        fechaNacimiento: data.fechaNacimiento ? new Date(data.fechaNacimiento) : null,
        lugarNacimiento: data.lugarNacimiento?.trim() || null,
        lugarResidencia: data.lugarResidencia?.trim() || null,
        profesion: data.profesion?.trim() || null,
        religion: data.religion?.trim() || null,
        telefono: data.telefono?.trim() || null,
        motivoConsulta: data.motivoConsulta?.trim() || null,
        nombrePadre: data.nombrePadre?.trim() || null,
        nombreMadre: data.nombreMadre?.trim() || null,
        estadoCivil: data.estadoCivil?.trim() || null,
        sexo: data.sexo?.trim() || null,
        ...(anamnesisData
          ? {
              anamnesis: {
                create: {
                  observacionPadresPrimeraConsulta: anamnesisData.observacionPadresPrimeraConsulta || null,
                  primeraConsultaMenor: anamnesisData.primeraConsultaMenor || null,
                },
              },
            }
          : {}),
      },
      select: { id: true },
    });
  },

  async findByIdAndUser(id: string, userId: string) {
    return prisma.paciente.findFirst({
      where: { id, userId },
      select: { id: true },
    });
  },

  async findDetailByIdAndUser(id: string, userId: string) {
    return prisma.paciente.findFirst({
      where: { id, userId },
      select: {
        id: true,
        nombreCompleto: true,
        tipoPaciente: true,
        fechaNacimiento: true,
        lugarNacimiento: true,
        lugarResidencia: true,
        profesion: true,
        religion: true,
        telefono: true,
        motivoConsulta: true,
        nombrePadre: true,
        nombreMadre: true,
        estadoCivil: true,
        sexo: true,
        createdAt: true,
        sesiones: {
          select: { id: true, fechaSesion: true, notasClinicas: true, createdAt: true },
          orderBy: { fechaSesion: 'desc' },
        },
        citas: {
          select: { id: true, fechaCita: true, createdAt: true },
          orderBy: { fechaCita: 'desc' },
        },
        anamnesis: {
          select: {
            antecedentesMedicos: true,
            antecedentesPropios: true,
            antecedentesFamiliares: true,
            observacionPadresPrimeraConsulta: true,
            primeraConsultaMenor: true,
            genogramaPath: true,
            historiaVital: true,
          },
        },
      },
    });
  },

  async findAll(userId: string, status?: 'active' | 'archived' | 'all') {
    return prisma.paciente.findMany({
      where: {
        userId,
        ...(status === 'active' ? { archivado: false } : {}),
        ...(status === 'archived' ? { archivado: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        nombreCompleto: true,
        fechaNacimiento: true,
        telefono: true,
        motivoConsulta: true,
        archivado: true,
        createdAt: true,
        _count: { select: { sesiones: true } },
      },
    });
  },

  async update(id: string, data: PacienteFormData) {
    return prisma.paciente.update({
      where: { id },
      data: {
        nombreCompleto: data.nombreCompleto.trim(),
        tipoPaciente: data.tipoPaciente,
        fechaNacimiento: data.fechaNacimiento ? new Date(data.fechaNacimiento) : null,
        lugarNacimiento: data.lugarNacimiento?.trim() || null,
        lugarResidencia: data.lugarResidencia?.trim() || null,
        profesion: data.profesion?.trim() || null,
        religion: data.religion?.trim() || null,
        telefono: data.telefono?.trim() || null,
        motivoConsulta: data.motivoConsulta?.trim() || null,
        nombrePadre: data.nombrePadre?.trim() || null,
        nombreMadre: data.nombreMadre?.trim() || null,
        estadoCivil: data.estadoCivil?.trim() || null,
        sexo: data.sexo?.trim() || null,
      },
    });
  }
};

export type PacienteListItem = Awaited<ReturnType<typeof pacienteRepository.findAll>>[number];
