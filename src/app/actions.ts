'use server';

import { pacienteService } from '@/services/paciente.service';
import { sesionService } from '@/services/sesion.service';
import { citaService } from '@/services/cita.service';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/supabase/auth';
import { anamnesisSchema, citaSchema, pacienteSchema, sesionSchema, type AnamnesisFormData, type CitaFormData, type PacienteFormData, type SesionFormData } from '@/lib/schemas';
import { genogramaService } from '@/services/genograma.service';

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

function handleZodError(error: z.ZodError): { error: string; fieldErrors: Record<string, string[]> } {
  const fieldErrors: Record<string, string[]> = {};
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (!fieldErrors[path]) fieldErrors[path] = [];
    fieldErrors[path].push(err.message);
  });
  return {
    error: 'Error de validación',
    fieldErrors,
  };
}

export async function crearPaciente(formData: PacienteFormData): Promise<ActionResult<{ id: string }>> {
  const validated = pacienteSchema.safeParse(formData);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    const paciente = await pacienteService.crearPaciente(user.id, validated.data);
    revalidatePath('/pacientes');
    return { success: true, data: { id: paciente.id } };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al crear paciente.' };
  }
}

export async function actualizarPaciente(formData: PacienteFormData & { id: string }): Promise<ActionResult<null>> {
  const validated = pacienteSchema.extend({ id: z.string().uuid() }).safeParse(formData);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await pacienteService.actualizarPaciente(validated.data.id, user.id, validated.data);
    revalidatePath('/pacientes');
    revalidatePath(`/pacientes/${validated.data.id}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al actualizar paciente.' };
  }
}

export async function guardarAnamnesis(pacienteId: string, data: AnamnesisFormData): Promise<ActionResult<null>> {
  const validated = anamnesisSchema.safeParse(data);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await pacienteService.guardarAnamnesis(pacienteId, user.id, validated.data);
    revalidatePath(`/pacientes/${pacienteId}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al guardar anamnesis.' };
  }
}

export async function agregarSesion(formData: SesionFormData): Promise<ActionResult<{ id: string }>> {
  const validated = sesionSchema.safeParse(formData);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    const sesion = await sesionService.agregarSesion(user.id, validated.data);
    revalidatePath(`/pacientes/${validated.data.pacienteId}`);
    return { success: true, data: { id: sesion.id } };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al agregar sesión.' };
  }
}

export async function agregarCita(formData: CitaFormData): Promise<ActionResult<{ id: string }>> {
  const validated = citaSchema.safeParse(formData);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    const cita = await citaService.agregarCita(user.id, validated.data);
    revalidatePath(`/pacientes/${validated.data.pacienteId}`);
    return { success: true, data: { id: cita.id } };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al agregar cita.' };
  }
}

export async function obtenerPacientes(
  status: 'active' | 'archived' | 'all' = 'active',
): Promise<ActionResult<Awaited<ReturnType<typeof pacienteService.obtenerPacientes>>>> {
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    const pacientes = await pacienteService.obtenerPacientes(user.id, status);
    return { success: true, data: pacientes };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al obtener pacientes.' };
  }
}

export async function obtenerPacientePorId(id: string) {
  if (!z.string().uuid().safeParse(id).success) return { success: false as const, error: 'ID inválido.' };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false as const, error: 'Sesión expirada.' };
  try {
    const paciente = await pacienteService.obtenerPacientePorId(id, user.id);
    if (!paciente) return { success: false as const, error: 'Paciente no encontrado.' };
    return { success: true as const, data: paciente };
  } catch (err) {
    console.error(err);
    return { success: false as const, error: 'Error al obtener paciente.' };
  }
}

export async function subirGenograma(pacienteId: string, formData: FormData): Promise<ActionResult<null>> {
  if (!z.string().uuid().safeParse(pacienteId).success) return { success: false, error: 'ID inválido.' };
  const file = formData.get('file');
  if (!(file instanceof File)) return { success: false, error: 'Seleccioná una imagen válida.' };
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return { success: false, error: 'El archivo debe ser JPG, PNG o WebP.' };
  }
  if (file.size > 10 * 1024 * 1024) return { success: false, error: 'La imagen no puede superar los 10 MB.' };

  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await genogramaService.subirGenograma(pacienteId, user.id, file);
    revalidatePath(`/pacientes/${pacienteId}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al subir el genograma.' };
  }
}

export async function obtenerUrlGenograma(pacienteId: string): Promise<ActionResult<{ url: string }>> {
  if (!z.string().uuid().safeParse(pacienteId).success) return { success: false, error: 'ID inválido.' };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    const url = await genogramaService.obtenerUrl(pacienteId, user.id);
    if (!url) return { success: false, error: 'No hay un genograma cargado.' };
    return { success: true, data: { url } };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al obtener el genograma.' };
  }
}

export async function eliminarGenograma(pacienteId: string): Promise<ActionResult<null>> {
  if (!z.string().uuid().safeParse(pacienteId).success) return { success: false, error: 'ID inválido.' };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await genogramaService.eliminar(pacienteId, user.id);
    revalidatePath(`/pacientes/${pacienteId}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al eliminar el genograma.' };
  }
}

export async function actualizarCita(formData: CitaFormData & { id: string }): Promise<ActionResult<null>> {
  const validated = citaSchema.extend({ id: z.string().uuid() }).safeParse(formData);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await citaService.actualizarCita(validated.data.id, user.id, validated.data);
    revalidatePath(`/pacientes/${validated.data.pacienteId}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al actualizar cita.' };
  }
}

export async function actualizarSesion(formData: SesionFormData & { id: string }): Promise<ActionResult<null>> {
  const validated = sesionSchema.extend({ id: z.string().uuid() }).safeParse(formData);
  if (!validated.success) return { success: false, ...handleZodError(validated.error) };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await sesionService.actualizarSesion(validated.data.id, user.id, validated.data);
    revalidatePath(`/pacientes/${validated.data.pacienteId}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al actualizar sesión.' };
  }
}

export async function archivarPaciente(id: string): Promise<ActionResult<null>> {
  if (!z.string().uuid().safeParse(id).success) return { success: false, error: 'ID inválido.' };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await pacienteService.archivarPaciente(id, user.id);
    revalidatePath('/pacientes');
    revalidatePath(`/pacientes/${id}`);
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al archivar paciente.' };
  }
}

export async function eliminarCita(id: string): Promise<ActionResult<null>> {
  if (!z.string().uuid().safeParse(id).success) return { success: false, error: 'ID inválido.' };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await citaService.eliminarCita(id, user.id);
    revalidatePath('/pacientes');
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al eliminar cita.' };
  }
}

export async function eliminarSesion(id: string): Promise<ActionResult<null>> {
  if (!z.string().uuid().safeParse(id).success) return { success: false, error: 'ID inválido.' };
  const user = await getAuthenticatedUser();
  if (!user) return { success: false, error: 'Sesión expirada.' };
  try {
    await sesionService.eliminarSesion(id, user.id);
    revalidatePath('/pacientes');
    return { success: true, data: null };
  } catch (err) {
    console.error(err);
    return { success: false, error: 'Error al eliminar sesión.' };
  }
}
