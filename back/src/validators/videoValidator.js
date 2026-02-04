/**
 * Validation Zod pour l'upload vidéo
 */

const { z } = require('zod');

// Schéma pour valider les données de l'upload
const videoUploadSchema = z.object({
  title: z.string().min(2, 'Le titre doit faire au moins 2 caractères').max(255),
  description: z.string().max(5000).optional().nullable(), // YouTube limite à 5000 caractères
  video: z.any().optional(), // Fichier Multer
  poster: z.any().optional(),
  srt: z.any().optional().nullable(),
});

/**
 * Valide les données de l'upload
 * @param {object} data - Données à valider (req.body + req.files)
 * @returns {{ success: boolean, data?: object, errors?: string[] }}
 */
function validateVideoUpload(data) {
  const result = videoUploadSchema.safeParse(data);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const messages = Object.values(errors).flat();
    return { success: false, errors: messages };
  }

  // Vérifications supplémentaires : fichiers obligatoires
  if (!data.video) return { success: false, errors: ['Le fichier vidéo est obligatoire.'] };
  if (!data.poster) return { success: false, errors: ['L\'image poster est obligatoire.'] };

  return { success: true, data: result.data };
}

module.exports = { validateVideoUpload };
