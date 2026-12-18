import { anamnesisRepository } from '@/repositories/anamnesis.repository';
import { pacienteRepository } from '@/repositories/paciente.repository';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const STORAGE_BUCKET = 'genogramas';

export const genogramaService = {
  async subirGenograma(pacienteId: string, userId: string, file: File) {
    const paciente = await pacienteRepository.findByIdAndUser(pacienteId, userId);
    if (!paciente) throw new Error('Paciente no encontrado');

    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${pacienteId}/genograma.${extension}`;
    const anamnesis = await anamnesisRepository.findByPacienteId(pacienteId, userId);
    const supabase = await createSupabaseServerClient();
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, file, { upsert: true, contentType: file.type });

    if (uploadError) throw uploadError;

    await anamnesisRepository.updateGenogramaPath(pacienteId, path);

    if (anamnesis?.genogramaPath && anamnesis.genogramaPath !== path) {
      const { error: removeError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([anamnesis.genogramaPath]);
      if (removeError) throw removeError;
    }

    return path;
  },

  async obtenerUrl(pacienteId: string, userId: string) {
    const paciente = await pacienteRepository.findByIdAndUser(pacienteId, userId);
    if (!paciente) throw new Error('Paciente no encontrado');

    const anamnesis = await anamnesisRepository.findByPacienteId(pacienteId, userId);
    if (!anamnesis?.genogramaPath) return null;

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(anamnesis.genogramaPath, 60 * 60);
    if (error) throw error;

    return data.signedUrl;
  },

  async eliminar(pacienteId: string, userId: string) {
    const paciente = await pacienteRepository.findByIdAndUser(pacienteId, userId);
    if (!paciente) throw new Error('Paciente no encontrado');

    const anamnesis = await anamnesisRepository.findByPacienteId(pacienteId, userId);
    if (anamnesis?.genogramaPath) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([anamnesis.genogramaPath]);
      if (error) throw error;
      await anamnesisRepository.updateGenogramaPath(pacienteId, null);
    }
  }
};
