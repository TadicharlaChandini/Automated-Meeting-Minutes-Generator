import React, { useState } from 'react';
import './Home.css';
import LoginModal from './LoginModal';
import SignupModal from './SignupModal';

const Home = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  return (
    <div className="home-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-brand">MOM.ai</div>
        <div className="nav-buttons">
          <button 
            className="btn-login" 
            onClick={() => setShowLoginModal(true)}
          >
            Login
          </button>
          <button 
            className="btn-signup" 
            onClick={() => setShowSignupModal(true)}
          >
            Sign up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Automated Meeting Minutes
          </h1>
          <h2 className="hero-subtitle">
            Powered by <span className="ai-text">AI</span>
          </h2>
          <p className="hero-description">
            Upload meeting audio and instantly receive accurate, structured minutes of meeting —
            summaries, decisions, and action items.
          </p>
          {/* <button className="btn-cta">Get started for free</button> */}
          <button className="btn-cta" onClick={() => setShowLoginModal(true)}>Get started</button>
        </div>
      </section>

      {/* Video to Audio Conversion Section */}
      <section className="conversion-section">
        <div className="conversion-card">
          <h3 className="conversion-title">Video to Audio Conversion</h3>
          <p className="conversion-description">
            Convert meeting video to audio — ideal for quick reviews and sharing.
          </p>
          <a href="https://www.freeconvert.com/convert/video-to-mp3" className="conversion-link">Click here to convert</a>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="how-it-works-section">
        <h2 className="section-title">How it works</h2>
        <div className="steps-container">
          <div className="step-card">
            <div className="step-line"></div>
            <h4 className="step-number">1. Upload</h4>
            <p className="step-description">Upload meeting audio or recordings</p>
          </div>
          <div className="step-card">
            <div className="step-line"></div>
            <h4 className="step-number">2. Process</h4>
            <p className="step-description">AI extracts discussions, decisions and actions</p>
          </div>
          <div className="step-card">
            <div className="step-line"></div>
            <h4 className="step-number">3. Deliver</h4>
            <p className="step-description">Get clean MOM and share instantly</p>
          </div>
        </div>
      </section>

      {/* Modals */}
      {/* {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}
      {showSignupModal && (
        <SignupModal onClose={() => setShowSignupModal(false)} />
      )} */}
      {/* Modals */}
    {showLoginModal && (
      <LoginModal 
        onClose={() => setShowLoginModal(false)} 
        onSwitchToSignup={() => {
          setShowLoginModal(false);
          setShowSignupModal(true);
        }}
      />
    )}
    {showSignupModal && (
      <SignupModal onClose={() => setShowSignupModal(false)} />
    )}
    </div>
  );
};

export default Home;