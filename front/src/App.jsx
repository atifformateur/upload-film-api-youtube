/**
 * Composant principal - Page d'accueil
 *
 * Page épurée, prête à recevoir le contenu métier.
 * Tous les styles sont dans styles.css (centralisé).
 */

import VideoForm from './components/VideoForm';

function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>API YouTube</h1>
      </header>
      <main className="main">
        <VideoForm />
      </main>
    </div>
  );
}

export default App;
