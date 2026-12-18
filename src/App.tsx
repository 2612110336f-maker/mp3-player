import { useState } from 'react';
import { PlayerDevice, type DeviceView } from './components/PlayerDevice';
import './App.css';

const viewOptions: { id: DeviceView; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

function App() {
  const [view, setView] = useState<DeviceView>('front');
  const [resetKey, setResetKey] = useState(0);

  const resetView = () => {
    setView('front');
    setResetKey((current) => current + 1);
  };

  return (
    <main className="studio-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Pocket 01 home">
          <span className="wordmark-symbol" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>POCKET <b>/ 01</b></span>
        </a>
        <div className="topbar-status">
          <span className="status-dot" />
          <span>FORM STUDY</span>
          <span className="status-divider">/</span>
          <span>PHASE 01</span>
        </div>
      </header>

      <section className="hero-layout" id="top">
        <div className="intro-column">
          <p className="eyebrow"><span>01</span> A POCKET-SIZED SOUND OBJECT</p>
          <h1>
            Music,<br />
            made <em>tangible.</em>
          </h1>
          <p className="intro-copy">
            An original portable player concept, shaped for the ritual of choosing a song and pressing play.
            Turn it around. Explore every side.
          </p>

          <div className="concept-note">
            <span className="note-rule" />
            <div>
              <p className="note-title">THE FIRST STUDY</p>
              <p>
                Phase 01 is focused on the 3D form and its materials. Music playback and working hardware
                controls are planned for Phase 02.
              </p>
            </div>
          </div>

          <div className="edition-block">
            <span className="edition-label">OBJECT No.</span>
            <span className="edition-number">001</span>
            <span className="edition-caption">POCKET PLAYER<br />ALUMINUM SERIES</span>
          </div>
        </div>

        <div className="device-column">
          <div className="stage-heading">
            <div>
              <span className="stage-kicker">INTERACTIVE MODEL</span>
              <h2>Contour study <span>— A</span></h2>
            </div>
            <span className="model-index">MP / 001</span>
          </div>

          <div className="device-stage" aria-label="Interactive 3D portable music player model">
            <div className="stage-grid" aria-hidden="true" />
            <div className="stage-coordinate coordinate-top">X <i /> Y <i /> Z</div>
            <PlayerDevice view={view} resetKey={resetKey} />
            <div className="stage-coordinate coordinate-bottom">ALUMINUM · GLASS · POLYMER</div>
            <span className="stage-corner corner-tl" aria-hidden="true" />
            <span className="stage-corner corner-tr" aria-hidden="true" />
            <span className="stage-corner corner-bl" aria-hidden="true" />
            <span className="stage-corner corner-br" aria-hidden="true" />
          </div>

          <div className="stage-toolbar">
            <div className="view-controls" aria-label="Model view">
              <span className="toolbar-label">VIEW</span>
              {viewOptions.map((option) => (
                <button
                  className={`view-button${view === option.id ? ' is-active' : ''}`}
                  key={option.id}
                  onClick={() => setView(option.id)}
                  type="button"
                  aria-pressed={view === option.id}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button className="reset-button" type="button" onClick={resetView}>
              <span aria-hidden="true">↺</span> Reset view
            </button>
          </div>
          <p className="gesture-hint">
            <span aria-hidden="true">↔</span> Drag to rotate <i /> Scroll or pinch to zoom
          </p>
        </div>
      </section>

      <section className="detail-strip" aria-label="Design details">
        <article className="detail-item">
          <span className="detail-number">01</span>
          <div>
            <h3>Softly machined</h3>
            <p>Rounded aluminum shell, crisp seams, and a quiet satin finish.</p>
          </div>
        </article>
        <article className="detail-item">
          <span className="detail-number">02</span>
          <div>
            <h3>Made to be touched</h3>
            <p>Raised navigation controls and a dedicated LYRICS key.</p>
          </div>
        </article>
        <article className="detail-item">
          <span className="detail-number">03</span>
          <div>
            <h3>Turn the object</h3>
            <p>Explore the front, edge, and back with mouse or touch.</p>
          </div>
        </article>
      </section>

      <footer className="page-footer">
        <span>INDEPENDENT CONCEPT PROJECT</span>
        <span>DESIGNED FOR THE LOVE OF LISTENING</span>
      </footer>
    </main>
  );
}

export default App;
