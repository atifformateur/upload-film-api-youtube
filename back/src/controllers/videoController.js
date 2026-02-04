const { query } = require('../config/database');
const { validateVideoUpload } = require('../validators/videoValidator');
const { getRelativePath } = require('../config/multer');
const { uploadToYouTube } = require('../services/youtubeService');
async function createVideo(req, res) {
  try {
    const files = req.files || {};
    const { title, description } = req.body;
    const dataToValidate = {
      title: title?.trim(),
      description: description?.trim() || null,
      video: files.video?.[0],
      poster: files.poster?.[0],
      srt: files.srt?.[0] || null,
    };

    const validation = validateVideoUpload(dataToValidate);
    if (!validation.success) {
      return res.status(400).json({ errors: validation.errors });
    }

    const videoPath = getRelativePath('video', files.video[0].filename);
    const posterPath = getRelativePath('poster', files.poster[0].filename);
    const srtPath = files.srt?.[0]
      ? getRelativePath('srt', files.srt[0].filename)
      : null;

    const result = await query(
      'INSERT INTO video (title, description, video_path, srt_path, poster_path) VALUES (?, ?, ?, ?, ?)',
      [title.trim(), description?.trim() || null, videoPath, srtPath, posterPath]
    );

    const videoId = result.rows.insertId;

    // Upload sur YouTube
    let youtubeVideoId = null;
    let youtubeWarning = null;
    try {
      const youtubeRes = await uploadToYouTube(videoPath, title.trim(), description?.trim() || '', posterPath, srtPath);
      youtubeVideoId = youtubeRes.id;
      await query('UPDATE video SET youtube_video_id = ? WHERE id = ?', [youtubeVideoId, videoId]);
    } catch (youtubeErr) {
      console.error('\nErreur upload YouTube:', youtubeErr.message);
      youtubeWarning = 'Upload YouTube échoué. Vidéo sauvegardée en local uniquement.';
    }

    // Insertion des illustrations (max 3)
    const illustrations = [
      files.illustration_1?.[0],
      files.illustration_2?.[0],
      files.illustration_3?.[0],
    ].filter(Boolean);

    for (let i = 0; i < illustrations.length; i++) {
      const fieldname = `illustration_${i + 1}`;
      const imagePath = getRelativePath(fieldname, illustrations[i].filename);
      await query(
        'INSERT INTO video_illustration (video_id, image_path, position) VALUES (?, ?, ?)',
        [videoId, imagePath, i + 1]
      );
    }

    const response = {
      message: 'Vidéo créée avec succès',
      id: videoId,
      youtube_video_id: youtubeVideoId,
    };
    if (youtubeWarning) response.warning = youtubeWarning;

    res.status(201).json(response);
  } catch (err) {
    console.error('Erreur createVideo:', err);
    res.status(500).json({ errors: ['Erreur serveur lors de l\'upload.'] });
  }
}

module.exports = { createVideo };
