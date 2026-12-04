import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">

      {/* Main welcome section */}
      <section className="home-main">
        <div className="home-text">
          <h1>
            Welcome to
            <br />
            <span>StudyBase!</span>
          </h1>

          <p>
            College life can get busy. Keep your courses, assignments,
            exams, and study materials together in one place.
          </p>

          <div className="home-buttons">
            <Link to="/login" className="home-login-button">
              Get Started
            </Link>

            <Link to="/register" className="home-register-button">
              Create Account
            </Link>
          </div>

          <p className="home-small-text">
            A little more organized, one class at a time.
          </p>
        </div>

        <div className="home-gallery">
          <div className="home-image-main">
            <img src="https://i.postimg.cc/JhKkMVrT/image.png" />
          </div>

          <div className="home-image-small home-image-pink">
            <img src="https://i.postimg.cc/XYbLvWbH/image.png" />
          </div>

          <div className="home-image-small home-image-yellow">
            <img src="https://i.postimg.cc/ZnNPT7sf/image.png" />
          </div>
        </div>
      </section>

      {/* Introduction and features */}
      <section className="home-intro">
        <h2>Everything in one place</h2>

        <p>
          Keep track of your classes, stay on top of deadlines,
          and save the materials you want to come back to later.
        </p>

        {/* Main features of StudyBase */}
        <div className="home-features">
          <div>
            <span>📚</span>
            <h3>Courses</h3>
            <p>Keep your classes organized.</p>
          </div>

          <div>
            <span>📝</span>
            <h3>Assignments & Exams</h3>
            <p>Keep track of upcoming deadlines.</p>
          </div>

          <div>
            <span>🎀</span>
            <h3>Study Materials</h3>
            <p>Save notes and class resources.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;