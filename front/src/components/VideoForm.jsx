/**
 * Formulaire d'upload de vidéo
 *
 * Champs : titre, description, vidéo, SRT, poster, 3 images d'illustration
 * Validations avant envoi au backend.
 */

import { useState } from 'react';

// URL de l'API backend (à adapter selon l'environnement)
const API_URL = 'http://localhost:3000';

function VideoForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [srtFile, setSrtFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [illustrationFiles, setIllustrationFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  /**
   * Vérifie les données avant envoi
   * Retourne un tableau d'erreurs (vide si tout est ok)
   */
  const validateForm = () => {
    const newErrors = [];

    if (!title.trim()) newErrors.push('Le titre est obligatoire.');
    else if (title.trim().length < 2) newErrors.push('Le titre doit faire au moins 2 caractères.');

    // Validation description (limite YouTube = 5000 caractères)
    if (description.trim().length > 5000) {
      newErrors.push('La description ne peut pas dépasser 5000 caractères.');
    }

    if (!videoFile) newErrors.push('Le fichier vidéo est obligatoire.');

    if (!posterFile) newErrors.push('L\'image poster est obligatoire.');

    if (illustrationFiles.length > 3) {
      newErrors.push('Maximum 3 images d\'illustration.');
    }

    return newErrors;
  };

  /**
   * Gère la soumission : validation puis envoi au backend
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);

    // 1. Validations côté client
    const formErrors = validateForm();
    if (formErrors.length > 0) {
      setErrors(formErrors);
      return;
    }

    // 2. Construction du FormData
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('video', videoFile);
    if (srtFile) formData.append('srt', srtFile);
    formData.append('poster', posterFile);
    illustrationFiles.forEach((file, index) => {
      formData.append(`illustration_${index + 1}`, file);
    });

    // 3. Envoi au backend
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/videos`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors(data.errors || [data.message] || ['Erreur lors de l\'envoi.']);
        return;
      }

      // Succès : on peut réinitialiser le formulaire
      setTitle('');
      setDescription('');
      setVideoFile(null);
      setSrtFile(null);
      setPosterFile(null);
      setIllustrationFiles([]);
      
      // Afficher un message avec ou sans warning YouTube
      const successMsg = data.warning 
        ? `Vidéo envoyée avec succès !\n\n⚠️ ${data.warning}`
        : 'Vidéo envoyée avec succès et publiée sur YouTube !';
      alert(successMsg);
    } catch (err) {
      setErrors(['Impossible de contacter le serveur.']);
    } finally {
      setLoading(false);
    }
  };

  const handleIllustrationChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    setIllustrationFiles(files);
  };

  return (
    <form className="video-form" onSubmit={handleSubmit}>
      <h2>Upload d'une vidéo</h2>

      {/* Affichage des erreurs */}
      {errors.length > 0 && (
        <div className="form-errors">
          {errors.map((err, i) => (
            <p key={i}>{err}</p>
          ))}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="title">Titre de la vidéo *</label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Mon tutoriel React"
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description de la vidéo (optionnel)"
          rows="4"
        />
      </div>

      <div className="form-group">
        <label htmlFor="video">Fichier vidéo *</label>
        <input
          type="file"
          id="video"
          accept="video/*"
          onChange={(e) => setVideoFile(e.target.files[0])}
        />
      </div>

      <div className="form-group">
        <label htmlFor="srt">Fichier SRT (sous-titres) - optionnel</label>
        <input
          type="file"
          id="srt"
          accept=".srt"
          onChange={(e) => setSrtFile(e.target.files[0])}
        />
      </div>

      <div className="form-group">
        <label htmlFor="poster">Image poster (miniature) *</label>
        <input
          type="file"
          id="poster"
          accept="image/*"
          onChange={(e) => setPosterFile(e.target.files[0])}
        />
      </div>

      <div className="form-group">
        <label htmlFor="illustrations">Images d'illustration (3 max)</label>
        <input
          type="file"
          id="illustrations"
          accept="image/*"
          multiple
          onChange={handleIllustrationChange}
        />
      </div>

      <button type="submit" className="submit-btn" disabled={loading}>
        {loading ? 'Envoi en cours...' : 'Envoyer la vidéo'}
      </button>
    </form>
  );
}

export default VideoForm;
